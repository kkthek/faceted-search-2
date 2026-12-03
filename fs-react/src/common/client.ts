/**
 * Faceted search 2
 *
 * (c) 2024 DIQA Projektmanagement GmbH
 *
 */
import {TypedJSON} from "typedjson";
import {DocumentQuery} from "app/common/request/document_query";
import {DocumentsResponse} from "app/common/response/documents_response";
import {FacetsQuery} from "app/common/request/facets_query";
import {FacetResponse} from "app/common/response/facet_response";
import {CategoryNode} from "app/common/response/category_node";
import {Document} from "app/common/response/document";
import downloadURL from "app/util/file_utils";

const HTTP_REQUEST_OPTIONS: any = {
    method: "POST",
    cache: "no-cache",
    credentials: "same-origin",
    redirect: "follow",
    referrerPolicy: "no-referrer"
}

const HTTP_REQUEST_JSON_OPTIONS: any = {
    ...HTTP_REQUEST_OPTIONS,
    headers: {
        "Content-Type": "application/json"
    }
}

class Client {

    private readonly baseUrl: string;
    private readonly noAbort: boolean;

    private oldDocumentSearchAbort: AbortController | undefined;
    private oldFacetSearchAbort: AbortController | undefined;

    constructor(url: string, noAbort = false) {
        this.baseUrl = url;
        this.noAbort = noAbort;
    }

    async searchDocuments(query: DocumentQuery): Promise<DocumentsResponse> {
        if (this.oldDocumentSearchAbort && !this.noAbort) {
            this.oldDocumentSearchAbort.abort();
        }
        this.oldDocumentSearchAbort = new AbortController();
        const response = await fetch(this.baseUrl + "/documents", {
            ...HTTP_REQUEST_JSON_OPTIONS,
            body: JSON.stringify(query),
            signal: this.oldDocumentSearchAbort.signal
        });
        await this.handleErrorIfAny(response);
        const deserializer = new TypedJSON(DocumentsResponse);
        const json = await response.json();
        return deserializer.parse(json) as DocumentsResponse;
    }

    async getDocumentById(id: string): Promise<Document> {
        const response = await fetch(this.baseUrl + "/document-by-id", {
            ...HTTP_REQUEST_JSON_OPTIONS,
            body: JSON.stringify({id: id})
        });
        await this.handleErrorIfAny(response);
        const deserializer = new TypedJSON(Document);
        const json = await response.json();
        return deserializer.parse(json) as Document;
    }

    async searchFacets(query: FacetsQuery): Promise<FacetResponse> {
        if (this.oldFacetSearchAbort && !this.noAbort) {
            this.oldFacetSearchAbort.abort();
        }
        this.oldFacetSearchAbort = new AbortController();
        const response = await fetch(this.baseUrl + "/facets", {
            ...HTTP_REQUEST_JSON_OPTIONS,
            body: JSON.stringify(query),
            signal: this.oldFacetSearchAbort.signal
        });
        await this.handleErrorIfAny(response);
        const deserializer = new TypedJSON(FacetResponse);
        const json = await response.json();
        return deserializer.parse(json) as FacetResponse;
    }

    async getCategoryTree(): Promise<CategoryNode> {
        const response = await fetch(this.baseUrl + "/category-tree", {
            ...HTTP_REQUEST_OPTIONS
        });
        await this.handleErrorIfAny(response);
        const deserializer = new TypedJSON(CategoryNode);
        const json = await response.json();
        return deserializer.parse(json) as CategoryNode;
    }

    async postCustomEndpointJson(url: string): Promise<any> {
        const response = await fetch(url, {
            ...HTTP_REQUEST_OPTIONS
        });
        await this.handleErrorIfAny(response);
        return await response.json();
    }

    async postCustomEndpoint(url: string): Promise<Blob> {
        const response = await fetch(url, {
            ...HTTP_REQUEST_OPTIONS
        });
        await this.handleErrorIfAny(response);
        return await response.blob();
    }

    async exportAsCsv(query: DocumentQuery, filename: string = 'search_export.csv'): Promise<void> {
        if (this.oldDocumentSearchAbort && !this.noAbort) {
            this.oldDocumentSearchAbort.abort();
        }
        this.oldDocumentSearchAbort = new AbortController();
        const response = await fetch(this.baseUrl + "/export-as-csv?filename=" + encodeURIComponent(filename), {
            ...HTTP_REQUEST_JSON_OPTIONS,
            body: JSON.stringify(query),
            signal: this.oldDocumentSearchAbort.signal
        });
        await this.handleErrorIfAny(response);

        const blob = await response.blob();
        const objectUrl = URL.createObjectURL(blob);
        try {
            downloadURL(objectUrl, filename);
        } finally {
            // give the browser a moment to start the download before releasing the blob
            setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
        }
    }

    async getSettingsForDevContext(): Promise<any> {
        const response = await fetch(this.baseUrl + "/settings", {
            ...HTTP_REQUEST_OPTIONS
        });
        await this.handleErrorIfAny(response);
        return await response.json();
    }

    private async handleErrorIfAny(response: Response) {
        if (!response.ok) {
            throw ({
                status: response.status,
                statusText: response.statusText,
                message: await response.text()
            });
        }
    }
}

export default Client;