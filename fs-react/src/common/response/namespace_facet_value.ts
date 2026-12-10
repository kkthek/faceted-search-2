import {jsonMember, jsonObject} from "typedjson";

@jsonObject
export class NamespaceFacetValue {
    @jsonMember(Number)
    namespace: number;
    @jsonMember(String)
    displayTitle: string;

    constructor(namespace: number, displayTitle: string) {
        this.namespace = namespace;
        this.displayTitle = displayTitle;
    }

    public isMainNamespace() {
        return this.namespace === 0;
    }
}