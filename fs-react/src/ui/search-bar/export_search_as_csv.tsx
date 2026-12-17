import React, {Suspense, useContext, useState} from "react";
import {Box, Link} from "@mui/material";
import {DocumentQuery} from "app/common/request/document_query";
import {WikiContext} from "app/index";
import DateTools from "app/util/date_tools";
import Client from "app/common/client";
import {BarLoader} from "react-spinners";
import EmptyPromise from "app/util/empty_promise";


function ExportSearchAsCsv(prop: {
    documentQuery: DocumentQuery
    client: Client
}) {
    const wikiContext = useContext(WikiContext);
    const exportAsCsv = wikiContext.config['fs2gExportConfiguration'] ?? false;
    const [downloadPromise, setDownloadPromise] = useState<Promise<void>>();
    if (!exportAsCsv || exportAsCsv.length === 0) {
        return;
    }

    const enabled = prop.documentQuery.categoryFacets.some(category => Object.keys(exportAsCsv).includes(category));
    if (!enabled) {
        return;
    }

    const onClick = (event: React.MouseEvent) => {
        event.preventDefault();
        const filename = `export_${DateTools.formatTimestamp(new Date())}.csv`;
        const promise = prop.client.exportAsCsv(prop.documentQuery, filename)
            .catch(e => console.error('CSV export failed', e));
        setDownloadPromise(promise);
    };

    return <Box className={'fs-export-link-box'}>
            <Link className={'fs-export-as-csv-link'}
                  key={'export-as-csv'}
                  onClick={onClick}
                  title={wikiContext.msg('fs-export-as-json')}>
                {wikiContext.msg('fs-export-as-csv')}
            </Link>
        {downloadPromise &&  <Suspense fallback={<BarLoader/>}>
            <EmptyPromise emptyPromise={downloadPromise}/>
        </Suspense>}
    </Box>;

}

export default ExportSearchAsCsv;