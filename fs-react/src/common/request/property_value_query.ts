import {jsonMember, jsonObject} from "typedjson";
import {Property} from "app/common/property";

@jsonObject
export class PropertyValueQuery {
    @jsonMember(Property)
    property: Property;

    @jsonMember(Number)
    valueLimit: number | null;
    @jsonMember(Number)
    valueOffset: number | null;
    @jsonMember(String)
    valueContains: string | null;

    constructor(property: Property, limit: number|null = null, offset: number|null = null, contains: string|null = null) {
        this.property = property;
        this.valueLimit = limit;
        this.valueOffset = offset;
        this.valueContains = contains === '' ? null : contains;
    }

    equals(that: PropertyValueQuery) {
        return that.property.equals(this.property) && that.valueContains === this.valueContains
            && that.valueLimit === this.valueLimit && that.valueOffset === this.valueOffset;
    }

    static forAllValues(property: Property, limit: number|null = null, offset: number|null = null) {
        return new PropertyValueQuery(property, limit, offset, null);
    }

    static forValuesContainingText(property: Property, text: string|null = null, limit: number|null = null, offset: number|null= null) {
        return new PropertyValueQuery(property, limit, offset, text);
    }

}