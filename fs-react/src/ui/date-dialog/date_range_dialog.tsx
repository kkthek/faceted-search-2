import "dayjs/locale/de";
import "dayjs/locale/de-at";
import "dayjs/locale/de-ch";
import "dayjs/locale/en";
import "dayjs/locale/en-gb";

import * as React from 'react';
import {useContext, useState} from 'react';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import {Box, FormGroup} from "@mui/material";
import {WikiContext} from "app/index";
import {DatePicker} from "@mui/x-date-pickers";
import {LocalizationProvider} from '@mui/x-date-pickers/LocalizationProvider';
import {AdapterDayjs} from '@mui/x-date-pickers/AdapterDayjs';
import dayjs from "dayjs";
import {FacetResponse} from "app/common/response/facet_response";
import {Property} from "app/common/property";
import EventHandler from "app/common/event_handler";
import {PropertyFacet} from "app/common/request/property_facet";
import {FacetValue} from "app/common/request/facet_value";
import {Range} from "app/common/range";

function DateRangeDialog(prop: {
    open: boolean,
    handleClose: () => void,
    facetResponse: FacetResponse,
    property: Property|null,
    eventHandler: EventHandler

}) {
    if (!prop.property) return;
    const property = prop.property as Property;
    const propertyValueCount = prop.facetResponse?.getPropertyValueCount(property);
    if (!propertyValueCount || propertyValueCount.values.length === 0) return;

    const first = propertyValueCount.values[0];
    const last = propertyValueCount.values[propertyValueCount.values.length - 1];
    const minDate = first?.range ? first.range.from as Date : new Date();
    const maxDate = last?.range ? last.range.to as Date : new Date();

    const wikiContext = useContext(WikiContext);
    const [range, setRange] = useState<Range>(new Range(minDate, maxDate));

    const onOK = function() {

        const propertyFacet = new PropertyFacet(property, [FacetValue.fromRange(range)]);
        prop.eventHandler.onValueClick(propertyFacet);
        prop.handleClose();
    }

    return (
        <>
            <Dialog
                open={prop.open}
                onClose={prop.handleClose}
                maxWidth={'md'}

                aria-labelledby="fs-date-range-dialog-title"
                aria-describedby="fs-date-range-dialog-description"
            >
                <DialogTitle id="fs-date-range-dialog-title">
                    {wikiContext.msg('fs-date-range')}
                </DialogTitle>
                <DialogContent>
                    <DialogContentText id="fs-date-range-dialog-description">
                        {wikiContext.msg('fs-facet-date-range-dialog-title')}
                    </DialogContentText>

                    <FormGroup>
                        <Box sx={{marginTop: '20px'}} className={'fs-date-range-content'}>
                            <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale={wikiContext.getLocale()}>
                            <DatePicker label={wikiContext.msg('fs-from')} value={dayjs(range.from)}
                                        onChange={(newValue) => {
                                            setRange(new Range(newValue?.toDate() ?? range.from, range.to))
                                        }
                            } />
                            <DatePicker sx={{marginLeft: '10px'}} label={wikiContext.msg('fs-to')} value={dayjs(range.to)}
                                        onChange={(newValue) => {
                                            setRange(new Range(range.from, newValue?.toDate() ?? range.to))
                                        }
                            } />
                            </LocalizationProvider>
                        </Box>
                    </FormGroup>
                </DialogContent>
                <DialogActions>
                    <Button onClick={prop.handleClose}>{wikiContext.msg('fs-cancel')}</Button>
                    <Button onClick={onOK} autoFocus>{wikiContext.msg('fs-ok')}</Button>
                </DialogActions>
            </Dialog>
        </>
    );
}

export default DateRangeDialog;



