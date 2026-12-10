import {Grid, Typography} from "@mui/material";
import * as React from "react";
import {SyntheticEvent, useContext} from "react";
import Client from "app/common/client";
import {FacetResponse} from "app/common/response/facet_response";
import {FacetValue} from "app/common/request/facet_value";
import {Property} from "app/common/property";
import {ValueCount} from "app/common/response/value_count";
import {WikiContext} from "app/index";
import PropertyValueTree from "app/ui/or-dialog/property_value_tree";
import PropertyValueGrid from "app/ui/or-dialog/property_value_grid";

function FacetOrDialogContent(prop: {
    client: Client,
    facetResponse: FacetResponse,
    selectedValues: FacetValue[],
    property: Property,
    onChange: (e: SyntheticEvent, checked: boolean, v: ValueCount) => void,
    onBulkChange: (e: SyntheticEvent | null, v: ValueCount[]) => void,
    filterText: string
}) {
    const wikiContext = useContext(WikiContext);
    let valueCounts = prop.facetResponse?.getPropertyValueCount(prop.property)?.values ?? [];
    let filterTextsLowercase = prop.filterText.toLowerCase().split(/\s+/);

    valueCounts = valueCounts.filter((v) => {
        let displayValue = v.getDisplayText(wikiContext);
        return filterTextsLowercase.length === 0 ||
            filterTextsLowercase.every((s) => displayValue.toLowerCase().indexOf(s) > -1);

    });

    if (prop.property.isRangeProperty() || prop.property.isBooleanProperty()) {
        return <Grid container spacing={2}>
            <Typography>Properties of type "datetime", "number" or "boolean" cannot be used with OR</Typography>
        </Grid>;
    }

    const selectedItemIds = valueCounts
        .filter((value) => prop.selectedValues.findFirst(
            (e: FacetValue) => e.containsValueOrMWTitle(value.value, value.mwTitle)) != null)
        .map(v => v.itemId());

    const groupConfiguration = wikiContext.config.fs2gPropertyGrouping[prop.property.title]
        || wikiContext.config.fs2gPropertyGroupingBySeparator[prop.property.title]
        || wikiContext.config.fs2gPropertyGroupingByUrl[prop.property.title];

    if (groupConfiguration) {
        return <PropertyValueTree property={prop.property}
                                  valueCounts={valueCounts}
                                  selectedItemIds={selectedItemIds}
                                  onBulkChange={prop.onBulkChange}
                                  client={prop.client}
        />;
    } else {
        return <PropertyValueGrid property={prop.property}
                                  valueCounts={valueCounts}
                                  selectedItemIds={selectedItemIds}
                                  onChange={prop.onChange}/>
    }

}

export default FacetOrDialogContent;