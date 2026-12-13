import React, {use} from "react";

function EmptyPromise(prop: {
    emptyPromise?: Promise<void>
}) {

    if (!prop.emptyPromise) return;
    use(prop.emptyPromise);

    return <></>

};

export default EmptyPromise;