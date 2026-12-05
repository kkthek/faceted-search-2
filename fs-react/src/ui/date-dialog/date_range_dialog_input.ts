import {Property} from "app/common/property";
import {FacetResponse} from "app/common/response/facet_response";
import {BaseQuery} from "app/common/request/base_query";
import {Dispatch, SetStateAction, useState} from "react";
import Client from "app/common/client";
import QueryUtils from "app/util/query_utils";


export class DateRangeDialogInput {
    open: boolean;
    property: Property | null;
    facetResponse: FacetResponse | null;

    constructor(open: boolean = false, property: Property|null = null, facetResponse: FacetResponse|null = null) {
        this.open = open;
        this.property = property;
        this.facetResponse = facetResponse;
    }

    static createDateRangeDialogState(baseQuery: BaseQuery, client: Client,
                                      setLoadPromise: Dispatch<SetStateAction<Promise<any>>>): [DateRangeDialogInput, () => void, (p: Property) => void] {
        const [openDateRangeDialog, setOpenDateRangeDialog] = useState<DateRangeDialogInput>(new DateRangeDialogInput());

        const handleCloseDateRangeDialog = function () {
            setOpenDateRangeDialog(new DateRangeDialogInput());
        };


        const onDateRangeDialogClick = function (p: Property) {

            const query = QueryUtils.prepareRangeQueryWithoutFacet(baseQuery, p);
            setLoadPromise(async function() {
                const response = await client.searchFacets(query);
                setOpenDateRangeDialog(new DateRangeDialogInput(true, p, response));
            });


        }

        return [openDateRangeDialog, handleCloseDateRangeDialog, onDateRangeDialogClick];
    }
}