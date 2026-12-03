import React, {useContext, useState} from "react";
import {Box, Link, Stack} from "@mui/material";
import {DocumentQuery} from "app/common/request/document_query";
import {WikiContext} from "app/index";
import ConfirmDialogSlide, {ConfirmDialogState} from "app/util/confirm_dialog";
import {generateAskQuery, getAskParams} from "app/util/ask_generator";
import DateTools from "app/util/date_tools";
import downloadURL from "app/util/file_utils";
import {encodeParameters} from "app/util/url_encoder";
import Client from "app/common/client";

function ExportSearchAsCsv(prop: {
    documentQuery: DocumentQuery
    client: Client
}) {
    const wikiContext = useContext(WikiContext);
    const exportAsCsv = wikiContext.config['fs2gExportConfiguration'] ?? false;
    if (!exportAsCsv || exportAsCsv.length === 0) {
        return;
    }

    const onClick = (event: React.MouseEvent) => {
        event.preventDefault();
        const filename = `export_${DateTools.formatTimestamp(new Date())}.csv`;
        prop.client.exportAsCsv(prop.documentQuery, filename)
            .catch(e => console.error('CSV export failed', e));
    };

    return <Box className={'fs-export-link-box'}>
            <Link className={'fs-export-as-csv-link'}
                  key={'export-as-csv'}
                  onClick={onClick}
                  title={wikiContext.msg('fs-export-as-json')}>
                {wikiContext.msg('fs-export-as-csv')}
            </Link>
    </Box>;

}

export default ExportSearchAsCsv;