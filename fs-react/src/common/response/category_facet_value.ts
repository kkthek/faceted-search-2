import {jsonMember, jsonObject} from "typedjson";
import {ElementWithURL} from "app/common/datatypes";

@jsonObject
export class CategoryFacetValue implements ElementWithURL {
    @jsonMember(String)
    category: string;
    @jsonMember(String)
    displayTitle: string;
    @jsonMember(String)
    url: string;


    constructor(category: string, displayTitle: string, url: string) {
        this.category = category;
        this.displayTitle = displayTitle;
        this.url = url;
    }

    getDisplayTitle(): string {
        return this.displayTitle;
    }

    getTitle(): string {
        return this.category;
    }

    getUrl(): string {
        return this.url;
    }
}