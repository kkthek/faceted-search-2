import * as React from "react";
import {SyntheticEvent, useContext, useEffect, useState} from "react";
import {SimpleTreeView, TreeItem} from "@mui/x-tree-view";
import {Property} from "app/common/property";
import Client from "app/common/client";
import {ValueCount} from "app/common/response/value_count";
import {WikiContext} from "app/index";
import TreeCreator, {GroupItem, Groups} from "app/ui/or-dialog/tree_generator";
import ObjectTools from "app/util/object_tools";
import FacetWithCount from "app/ui/common/facet_with_count";

function PropertyValueTree(prop: {
    client: Client,
    property: Property,
    selectedItemIds: string[],
    valueCounts: ValueCount[],
    onBulkChange: (e: SyntheticEvent | null, v: ValueCount[]) => void
}) {
    const wikiContext = useContext(WikiContext);

    const groupConfiguration = wikiContext.config.fs2gPropertyGrouping[prop.property.title];
    const groupConfigurationBySeparator = wikiContext.config.fs2gPropertyGroupingBySeparator[prop.property.title];
    const groupConfigurationByUrl = wikiContext.config.fs2gPropertyGroupingByUrl[prop.property.title];

    let groups: Groups|null = null;
    if (groupConfigurationBySeparator) {
        groups = TreeCreator.createGroupItemsBySeparator(prop.valueCounts, groupConfigurationBySeparator, wikiContext);
    } else if (groupConfiguration) {
        groups = TreeCreator.createGroupItemsBySpecifiedValues(prop.valueCounts, groupConfiguration, wikiContext);
    }

    const [jsonResponse, setJsonResponse] = useState<any>(false);
    const [content, setContent] = useState<Groups|null>(groups);
    const [selectedItems, setSelectedItems] = useState<string[]>(prop.selectedItemIds.map(i => encodeURIComponent(i)));

    useEffect(() => {
        if (!groupConfigurationByUrl) {
            return;
        }
        if (jsonResponse) {
            const groups = TreeCreator.createGroupItemsBySpecifiedValues(prop.valueCounts, jsonResponse, wikiContext);
            setContent(groups);
            return;
        }
        const path = groupConfigurationByUrl.trim();
        prop.client.postCustomEndpointJson(wikiContext.globals.mwRestUrl + path).then((jsonObject) => {
            setJsonResponse(jsonObject);
        });

    }, [prop.valueCounts, jsonResponse]);

    function onSelectedItemsChange(event: React.SyntheticEvent | null, itemIds: string[]) {
        const decodedItemIds = itemIds.map(i => decodeURIComponent(i));

        const selectedValueCounts = prop.valueCounts.filter(v => {
            let id = v.itemId();
            return decodedItemIds.includes(id);
        });
        setSelectedItems(itemIds);
        prop.onBulkChange(event, selectedValueCounts);
    }

    const groupIds = Object.keys(content ?? []);
    return <SimpleTreeView checkboxSelection={true}
                           expandedItems={groupIds.map(groupIdPrefix)}
                           multiSelect={true}
                           selectedItems={selectedItems}
                           selectionPropagation={{descendants: true, parents: true}}
                           onSelectedItemsChange={onSelectedItemsChange}
    >{createItemsFromGroups(content ?? {})}
    </SimpleTreeView>
}

function groupIdPrefix(groupId: string) {
    return "group_" + groupId;
}

function createItemsFromGroups(groups: Groups) {
    const groupTreeItems = [];
    const orderedGroupIds = ObjectTools.orderKeys(groups ?? {});
    for (let groupId in orderedGroupIds) {

        if (groupId === '__ungrouped__') {
            groups[groupId].items
                .sort((a, b) => a.label.localeCompare(b.label))
                .map((v: GroupItem) => {
                    return <TreeItem key={encodeURIComponent(v.id)}
                                     itemId={encodeURIComponent(v.id)}
                                     label={<FacetWithCount displayTitle={v.label} count={v.count}/>}
                    />
                }).forEach(e => groupTreeItems.push(e));
            continue;
        }
        const facetValueTreeItems = groups[groupId].items
            .sort((a, b) => a.label.localeCompare(b.label))
            .map((v: GroupItem) => {
                return <TreeItem key={encodeURIComponent(v.id)}
                                 itemId={encodeURIComponent(v.id)}
                                 label={<FacetWithCount displayTitle={v.label} count={v.count}/>}
                />
            });
        if (facetValueTreeItems.length === 0) {
            return;
        }
        groupTreeItems.push(<TreeItem key={groupIdPrefix(groupId)}
                                      itemId={groupIdPrefix(groupId)}
                                      label={groups[groupId].label}
        >{facetValueTreeItems}</TreeItem>);
    }
    return groupTreeItems;
}

export default PropertyValueTree;