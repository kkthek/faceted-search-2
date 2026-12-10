/**
 * Faceted search 2
 *
 * (c) 2024 DIQA Projektmanagement GmbH
 *
 * interfaces, enums and types used in the request and response objects
 */
import {DocumentsResponse} from "app/common/response/documents_response";
import {BaseQuery} from "app/common/request/base_query";
import {FacetResponse} from "app/common/response/facet_response";
import {FacetsQuery} from "app/common/request/facets_query";
import {DocumentQuery} from "app/common/request/document_query";
import DocumentQueryBuilder from "app/common/query_builders/document_query_builder";
import ConfigUtils from "app/util/config_utils";
import FacetQueryBuilder from "app/common/query_builders/facet_query_builder";

export interface ElementWithURL {
    getUrl(): string;
    getTitle(): string;
    getDisplayTitle(): string;
}

export type ValueType = string | number | boolean | Date;

export enum Datatype {
    string,
    number,
    datetime,
    boolean,
    wikipage,
    internal
}

export enum Order {
    asc,
    desc
}


export interface Sortable<T> {
    compareAlphabetically(that: T): number;
    compareByCount(that: T): number;
}


export interface SearchStateDocument {
    documentResponse: DocumentsResponse;
    query: DocumentQuery;
}

export interface SearchStateFacet {
    facetsResponse: FacetResponse;
    query: FacetsQuery;
}