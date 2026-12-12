import React, {useContext, useEffect, useState} from "react";

import {Link} from "@mui/material";
import Box from "@mui/material/Box";
import Fullscreen from "@mui/icons-material/Fullscreen";
import FullscreenExit from "@mui/icons-material/FullscreenExit";
import {WikiContext} from "app/index";

const STORAGE_KEY = 'diqa.fs2.maximized';

function readStoredState(): boolean {
    try {
        return window.localStorage.getItem(STORAGE_KEY) === 'true';
    } catch (e) {
        return false;
    }
}

function writeStoredState(maximized: boolean) {
    try {
        window.localStorage.setItem(STORAGE_KEY, String(maximized));
    } catch (e) {
        // localStorage not available (e.g. privacy mode), ignore
    }
}

function applySize(maximized: boolean) {
    const browserWindow = window as any;
    if (!browserWindow.$) return;
    browserWindow.$('.container').css({'max-width': maximized ? '100%' : ''});
    browserWindow.$('.container-fluid').css({'max-width': maximized ? '100%' : ''});
}

function MaximizeButton(prop: {

}) {
    const wikiContext = useContext(WikiContext);
    const [toggle, setToggle] = useState(readStoredState);
    const skin = wikiContext.config['skin'];
    const isChameleon = skin === 'chameleon';

    useEffect(() => {
        if (!isChameleon) return;
        applySize(toggle);
    }, [toggle, isChameleon]);

    if (!isChameleon) return;

    const toggleSize = () => {
        const newState = !toggle;
        writeStoredState(newState);
        setToggle(newState);
    };

    return <Box className={'fs-open-in-full'}>
        <Link sx={{cursor: 'pointer'}}
              target="_blank" onClick={toggleSize}>
            {toggle ? <FullscreenExit /> : <Fullscreen/>}
        </Link>
    </Box>

}

export default MaximizeButton;
