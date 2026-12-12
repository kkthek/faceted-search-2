import {TypedJSON} from "typedjson";
import {Property} from "../property";
import {PropertyValueQuery} from "../request/property_value_query";
import {BaseQuery} from "../request/base_query";
import {FacetsQuery} from "../request/facets_query";
import {Datatype} from "app/common/datatypes";
import {WikiContextAccessor} from "app/common/wiki_context";

class FacetQueryBuilder {

    private query: FacetsQuery;

    constructor() {
        this.query = new FacetsQuery(
            "",
            [],
            [],
            [],
            [],
            []
        );
    }

    withQueryFromJson(json: string) {
        const deserializer = new TypedJSON(FacetsQuery);
        this.query = deserializer.parse(json) as FacetsQuery;
        return this;
    }

    withoutPropertyFacet(p: Property) {
        this.query.removePropertyFacet(p);
        return this;
    }

    withRangeQuery(property: Property): FacetQueryBuilder {
        this.query.rangeQueries.push(property);
        return this;
    }

    clearRangeQueriesForProperty(p : Property) {
        this.query.removeRangeQuery(p);
        return this;
    }

    clearAllRangeQueries() {
        this.query.rangeQueries = [];
        return this;
    }

    withPropertyValueQuery(propertyValueQuery: PropertyValueQuery): FacetQueryBuilder {
        if (!propertyValueQuery) return this;
        const valueQuery = this.query.findPropertyValueQuery(propertyValueQuery.property);
        if (valueQuery !== null) {
            this.query.replacePropertyValueQuery(propertyValueQuery);
        } else {
            this.query.propertyValueQueries.push(propertyValueQuery);
        }
        return this;
    }

    withTagCloudQuery(wikiContext: WikiContextAccessor): FacetQueryBuilder {
        const tagCloudProperty = wikiContext.config.fs2gTagCloudProperty;
        const facetValueLimit = wikiContext.config.fs2gFacetValueLimit;
        if (tagCloudProperty === false || tagCloudProperty === '') {
            return this;
        }
        const valueQuery = PropertyValueQuery.forAllValues(new Property(tagCloudProperty, Datatype.string), facetValueLimit);
        return this.withPropertyValueQuery(valueQuery);
    }

    existsUnlimitedPropertyValueQuery(property: Property): boolean {
        const valueQuery = this.query.findPropertyValueQuery(property);
        if (valueQuery === null) return false;
        return valueQuery.valueLimit === null
    }

    clearPropertyValueQueryForProperty(p : Property) {
        this.query.removePropertyValueQuery(p);
        return this;
    }

    clearAllPropertyValueQueries() {
        this.query.propertyValueQueries = [];
        return this;
    }

    updateBaseQuery(base: BaseQuery): FacetQueryBuilder {
        this.query.updateBaseQuery(base);
        return this;
    }

    build(): FacetsQuery {
        return this.query;
    }

}

export default FacetQueryBuilder;