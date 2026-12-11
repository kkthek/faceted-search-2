import {ValueCount} from "app/common/response/value_count";
import {WikiContextAccessor} from "app/common/wiki_context";
import ObjectTools from "app/util/object_tools";

export class GroupItem {
    id: string
    label: string
    count: number

    constructor(value: string, label: string, count: number) {
        this.id = value;
        this.label = label;
        this.count = count;
    }
}

export class Group {
    label: string
    items: GroupItem[]

    constructor(label: string) {
        this.label = label;
        this.items = [];
    }

    public addGroupItem(item: GroupItem) {
        this.items.push(item);
    }
}

export interface Groups {
    [key: string]: Group;
}

class TreeCreator {

    static createGroupItemsBySeparator(valueCounts: ValueCount[], separator: string, wikiContext: WikiContextAccessor): Groups {

        const groups: Groups = {};
        valueCounts.forEach((v) => {

            const valueLabel = v.getDisplayText(wikiContext);
            const valueId = v.itemId();
            const parts = valueId.split(separator);
            if (parts.length === 1) {
                groups['__ungrouped__'] = groups['__ungrouped__'] ?? new Group('-');
                const itemLabel = valueLabel !== valueId ? valueLabel : parts[0].trim();
                groups['__ungrouped__'].addGroupItem(new GroupItem(valueId, itemLabel, v.count));
            } else if (parts.length > 1) {
                const groupName = parts[0].trim();
                groups[groupName] = groups[groupName] ??  new Group(groupName);
                const itemLabel = valueLabel !== valueId ? valueLabel : parts.splice(1).join(separator);
                groups[groupName].addGroupItem(new GroupItem(valueId, itemLabel, v.count));
            }
        });

        return groups;
    }

    static createGroupItemsBySpecifiedValues(valueCounts: ValueCount[], specifiedValues: any, wikiContext: WikiContextAccessor): Groups {

        const groups: Groups = {};
        const groupsCopy = ObjectTools.deepClone(specifiedValues);
        this.validateGroupConfiguration(groupsCopy);
        for (let groupId in groupsCopy) {
            const groupItems = valueCounts.intersect(
                (v) => v.itemId(),
                groupsCopy[groupId]
            );
            if (groupItems.length === 0) {
                continue;
            }
            groups[groupId] = new Group(groupId);
            groupItems.map((v) => {
                const value =  v.itemId();
                const displayText = v.getDisplayText(wikiContext);
                return new GroupItem(value, displayText, v.count)
            })
            .forEach(item => groups[groupId].addGroupItem(item));
        }

        return groups;
    }

    private static validateGroupConfiguration(specifiedValues: any) {
        if (specifiedValues === undefined || typeof specifiedValues !== 'object') {
            const message = "Group configuration must be an object. " +
                "Found: "+JSON.stringify(specifiedValues);
            throw new Error(message);
        }
        for(let groupId in specifiedValues) {
            const groupConfiguration = specifiedValues[groupId];
            if (!Array.isArray(groupConfiguration)) {
                const message = "Group configuration error. Value for key '"+groupId+"' must be an array. " +
                    "Found: "+JSON.stringify(groupConfiguration);
                throw new Error(message);
            }
            for(let i = 0; i < groupConfiguration.length; i++) {
                const groupItem = groupConfiguration[i];
                if (typeof groupItem !== 'string' && typeof groupItem !== 'number') {
                    const message = "The "+i+". value of key '"+groupId+"' must be of type string or number. " +
                        "Found: "+JSON.stringify(groupItem);
                    throw new Error(message);
                }
            }
        }
    }
}

export default TreeCreator;
