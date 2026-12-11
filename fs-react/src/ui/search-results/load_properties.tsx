import React, {use} from "react";
import {Document} from "app/common/response/document";
import {Table, TableBody, TableCell, TableRow} from "@mui/material";
import {PropertyFacetValues} from "app/common/response/property_facet_values";
import WikiLink from "app/ui/common/wiki_link";
import ValueSerializer from "app/util/value_serializer";
import Box from "@mui/material/Box";


const LoadProperties = function LoadProperties(prop: {
    documentPromise?: Promise<Document>
}) {

    if (!prop.documentPromise) return;
    const document= use(prop.documentPromise);

    let index = 0;
    const rows = document.propertyFacets
        .sort(PropertyFacetValues.compareByProperty())
        .map((pfv) => {

            const key = 'article-properties-' + document.id + pfv.property.title;
            return <Row key={key} keyValue={key} pfv={pfv} index={index++}/>
        });

    return <Box className={'fs-all-properties'}>
        <Table size="small" aria-label="simple table"><TableBody>{rows}</TableBody></Table>
    </Box>

}

function Row(prop: { pfv: PropertyFacetValues, keyValue: string, index: number }) {
    return <TableRow className={prop.index % 2 === 0 ? "fs-annotation-snippet-row-even" : "fs-annotation-snippet-row-odd"}>
        <TableCell><WikiLink page={prop.pfv.property}/></TableCell>
        <TableCell>{ValueSerializer.getValues(prop.pfv, prop.keyValue)}</TableCell>
    </TableRow>
}

export default LoadProperties;
