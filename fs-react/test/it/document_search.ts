import DocumentQueryBuilder from "app/common/query_builders/document_query_builder";
import Client from "app/common/client";
import {Datatype} from "app/common/datatypes";
import {Property} from "app/common/property";
import {MWTitle} from "app/common/mw_title";
import {FacetValue} from "app/common/request/facet_value";
import {PropertyFacet} from "app/common/request/property_facet";
import "app/util/array_ext";

/**
 * Faceted search 2
 *
 * Integration test
 *
 * (c) 2024 DIQA Projektmanagement GmbH
 *
 */
const assert = require('assert');

let client: Client;
function initSolr() {
    let proxyUrl = 'http://localhost:9000';
    client = new Client(proxyUrl, true);
}
initSolr();
let globalResult: any = null;
let asserts = (assertCallback: any) => {
    if (!globalResult) {
        setTimeout(asserts.bind(this, assertCallback), 100);
        return;
    }
    assertCallback(globalResult);
};

let logErrors = (e: Error) => {
    if (e.message === 'fetch failed') {
        console.warn("\n\n-------- Is Proxy running?? -------------\n\n");
    }
    //console.log("details: %o", e);
}

describe('document-search', function () {
    it('request document with search text', function () {
        globalResult = null;
        let query = new DocumentQueryBuilder()
            .withSearchText('DIQA')
            .build();
        client.searchDocuments(query).then((e) => {
            globalResult = e;
        }).catch((e) => {
            logErrors(e);
            globalResult = { error_msg : 'failed', detail: e instanceof Error ? e.message:'unknown' };
        });
        asserts((response: any) => {
            if (response.error_msg != null) {
                assert.fail(response.detail);
                return;
            }
            assert.equal(response.docs[0].title, 'Markus, Schumacher.');

        });
    });
});

describe('document-search', function () {
    it('request document with wikipage property constraint', function () {
        globalResult = null;
        let query = new DocumentQueryBuilder()
            .withPropertyFacet(new PropertyFacet(new Property('Works at', Datatype.wikipage),
                [new FacetValue(null, new MWTitle('DIQA-GmbH', 'DIQA'), null)]))
            .build();
        client.searchDocuments(query).then((e) => {
            globalResult = e;
        }).catch((e) => {
            logErrors(e);
            globalResult = { error_msg : 'failed', detail: e instanceof Error ? e.message:'unknown' };
        });
        asserts((response: any) => {
            if (response.error_msg != null) {
                assert.fail(response.detail);
                return;
            }
            assert.equal(response.docs[0].title, 'Markus, Schumacher.');

        });
    });
});