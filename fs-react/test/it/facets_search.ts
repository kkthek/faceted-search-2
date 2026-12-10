import Client from "app/common/client";
import {Datatype} from "app/common/datatypes";
import FacetsQueryBuilder from "app/common/query_builders/facet_query_builder";
import {Property} from "app/common/property";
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
let globalResult : any  = null;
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

describe('facets-search', function () {
    it('request facets for datetime property', function () {
        globalResult = null;

        let query = new FacetsQueryBuilder()
            .withRangeQuery(new Property('Was born at',Datatype.datetime))
            .build();
        client.searchFacets(query).then((e) => {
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
            assert.equal(response.valueCounts.length, 1);
            assert.equal(response.valueCounts[0].property.title, "Was born at");
            assert.equal(response.valueCounts.length, 1);


        });

    });
});
