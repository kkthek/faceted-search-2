import {jsonArrayMember, jsonObject} from "typedjson";
import {PropertyValueCount} from "app/common/response/property_value_count";
import {Property} from "app/common/property";

@jsonObject
export class FacetResponse {

    @jsonArrayMember(PropertyValueCount)
    valueCounts: PropertyValueCount[];


    constructor() {
        this.valueCounts = [];
    }

    getPropertyValueCount(property: Property): PropertyValueCount | null {
        if (!this.valueCounts) {
            return null;
        }
        return this.valueCounts.findFirst((e: PropertyValueCount) => e.property.title === property.title);
    }

    isEmpty() {
        return (this.valueCounts || []).length === 0;
    }
}