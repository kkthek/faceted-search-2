import {Document} from "app/common/response/document";
import {Datatype, Order, SearchStateDocument, SearchStateFacet, Sortable, ValueType} from "app/common/datatypes";
import {Property} from "app/common/property";
import {Sort} from "app/common/request/sort";
import {MWTitle} from "app/common/mw_title";
import {WikiContextAccessor} from "app/common/wiki_context";
import {FacetResponse} from "app/common/response/facet_response";
import {FacetsQuery} from "app/common/request/facets_query";
import {DocumentsResponse} from "app/common/response/documents_response";
import DocumentQueryBuilder from "app/common/query_builders/document_query_builder";
import FacetQueryBuilder from "app/common/query_builders/facet_query_builder";

class ConfigUtils {

    static getSortFunction<T extends Sortable<T>>(sortType: string): (a: T, b: T) => number {
        switch (sortType) {
            case 'sort-by-count':
                return (a: T, b: T) => a.compareByCount(b);
            default:
            case 'sort-alphabetically':
                return (a: T, b: T) => a.compareAlphabetically(b);
        }
    }

    static getFileExtension(url: string) {
        let u = (URL as any).parse(url);
        if (u === null) return '';
        return u['pathname'].toLowerCase().split('.').pop();
    }

    static getFileType(ext: string) {
        switch (ext) {
            case 'pdf': return "application/pdf";
            case 'png': return "image/png";
            case 'jpeg':
            case 'jpe':
            case 'jfif':
            case 'pjpeg':
            case 'pjp':
            case 'jpg': return "image/jpeg";
            case 'gif': return "image/gif";
            case 'bmp': return "image/bmp";
            case 'webp': return "image/webp";
            case 'svg':
            case 'svgz': return "image/svg+xml";
            case 'ico':
            case 'cur': return "image/x-icon";
            case 'tif':
            case 'tiff': return "image/tiff";
            case 'avif': return "image/avif";
            case 'apng': return "image/apng";
            case 'heic': return "image/heic";
            case 'heif': return "image/heif";
            default:
                return 'application/text';
        }
    }

    static getAllSorts(): Sort[] {
        return [
            new Sort('score', new Property('score', Datatype.internal), Order.desc),
            new Sort('newest', new Property('_MDAT', Datatype.datetime), Order.desc),
            new Sort('oldest', new Property('_MDAT', Datatype.datetime), Order.asc),
            new Sort('ascending', new Property('displaytitle', Datatype.internal), Order.asc),
            new Sort('descending', new Property('displaytitle', Datatype.internal), Order.desc)
        ];
    }

    static getSortByKeyOrDefault(key: string): Sort {
        const allSorts = ConfigUtils.getAllSorts();
        return allSorts.findFirst(sort => sort.getKey() === key) ?? allSorts[0];
    }


    static getFileResourceURL(doc: Document) {
        let previewUrlPropertyValues = doc.getPropertyFacetValues("Diqa import fullpath")
        if (previewUrlPropertyValues?.values.length === 0) {
            const oldPreviewUrlPropertyValues = doc.getPropertyFacetValues("diqa_import_fullpath"); // fallback
            previewUrlPropertyValues = oldPreviewUrlPropertyValues ?? previewUrlPropertyValues;
        }
        return previewUrlPropertyValues?.values[0] as string;
    }

    static replaceSMWVariables(doc: Document, url: string) {

        const smwVariables = url.matchAll(/\{SMW:([^}]+)}/g);

        // @ts-ignore
        for (let smwVariable of smwVariables) {
            const propertyName = smwVariable[1];
            const pfv = doc.getPropertyFacetValues(propertyName);
            if (pfv === null) continue;

            const value = pfv.values.map((value: ValueType | MWTitle) => {
                const mwTitle = value as MWTitle;
                return mwTitle.title ? mwTitle.title : value.toString();
            }).join(',');
            url = url.replace(`{SMW:${propertyName}}`, encodeURIComponent(value));
        }

        return url;
    }

    static replaceMagicWords(doc: Document, url: string, wikiContext: WikiContextAccessor) {
        let s = url;
        s = s.replace('{{CURRENTUSER}}', encodeURIComponent(wikiContext.username));
        s = s.replace(/\{\{PAGENAME(E)?}}/g, encodeURIComponent(doc.title));
        s = s.replace('{{NAMESPACENUMBER}}', encodeURIComponent(doc.namespaceFacet.namespace.toString()));
        s = s.replace(/\{\{FULLPAGENAME(E)?}}/g, encodeURIComponent(this.getFullTitle(wikiContext, doc)));
        return s;
    }

    private static getFullTitle(wikiContext: WikiContextAccessor, doc: Document) {
        const namespaceAsText = this.getNamespaceAsText(wikiContext, doc.namespaceFacet.namespace);
        return doc.namespaceFacet.isMainNamespace() ? doc.title : `${namespaceAsText}:${doc.title}`;
    }

    public static getNamespaceAsText(wikiContext: WikiContextAccessor, namespace: number) {
        const namespaces = wikiContext.config['wgFormattedNamespaces'];
        return namespaces[namespace] ?? '';
    }

    public static emptySearchStateDocument(): SearchStateDocument {
        return {
            documentResponse: new DocumentsResponse(),
            query: new DocumentQueryBuilder()
                .withSort(ConfigUtils.getSortByKeyOrDefault(''))
                .build()
        }
    }

    public static emptySearchStateFacet(): SearchStateFacet {
        return {
            facetsResponse: new FacetResponse(),
            query: new FacetQueryBuilder()
                .build()
        }
    }
}

export default ConfigUtils;
