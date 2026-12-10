import {jsonArrayMember, jsonMember, jsonObject} from "typedjson";
import {CategoryFacetCount} from "app/common/response/category_facet_count";
import {PropertyFacetCount} from "app/common/response/property_facet_count";
import {NamespaceFacetCount} from "app/common/response/namespace_facet_count";
import {Property} from "app/common/property";
import {Document} from "app/common/response/document";

@jsonObject
export class DocumentsResponse {
    @jsonMember(Number)
    numResults: number;
    @jsonArrayMember(Document)
    docs: Document[];
    @jsonArrayMember(CategoryFacetCount)
    categoryFacetCounts: CategoryFacetCount[];
    @jsonArrayMember(PropertyFacetCount)
    propertyFacetCounts: PropertyFacetCount[];
    @jsonArrayMember(NamespaceFacetCount)
    namespaceFacetCounts: NamespaceFacetCount[];
    @jsonMember(Boolean)
    titleExists: boolean;

    constructor() {
        this.numResults = 0;
        this.docs = [];
        this.namespaceFacetCounts = [];
        this.categoryFacetCounts = [];
        this.propertyFacetCounts = [];
        this.titleExists = false;
    }

    containsNamespace(ns: number): boolean {
        return this.namespaceFacetCounts.findFirst((e: NamespaceFacetCount) => e.namespace.toString() === ns.toString(),) != null;
    }

    getPropertyFacetCount(property: Property) {
        return this.propertyFacetCounts.findFirst((p: PropertyFacetCount) => p.property.title === property.title);
    }

    getPropertyFacetCountByItemId(itemId: string) {
        return this.propertyFacetCounts.findFirst(
            (pfc: PropertyFacetCount) => pfc.property.getItemId() === itemId);
    }

    getCategoryFacetCount(category: string) {
        return this.categoryFacetCounts.findFirst((c: CategoryFacetCount) => c.category === category);
    }

    getCategoriesFromFacetCounts(): string[] {
        return this.categoryFacetCounts.map((c: CategoryFacetCount) => c.category);
    }

}