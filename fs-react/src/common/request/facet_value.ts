import {jsonMember, jsonObject} from "typedjson";
import ValueDeserializer from "app/util/value_deserializer";
import {MWTitle} from "app/common/mw_title";
import {Range} from "app/common/range";
import {ValueType} from "app/common/datatypes";
import {ValueCount} from "app/common/response/value_count";

@jsonObject
export class FacetValue {
    @jsonMember({deserializer: value => ValueDeserializer.deserializeValue(value)})
    value: ValueType | null;
    @jsonMember(MWTitle)
    mwTitle: MWTitle | null;
    @jsonMember(Range)
    range: Range | null;


    constructor(value: ValueType | null, mwTitle: MWTitle | null, range: Range | null) {
        this.value = value;
        this.mwTitle = mwTitle;
        this.range = range;
    }

    isEmpty() {
        return this.isNullish(this.value)
            && this.isNullish(this.mwTitle)
            && this.isNullish(this.range);
    }

    static fromValueCount(valueCount: ValueCount) {
        return new FacetValue(valueCount.value, valueCount.mwTitle, valueCount.range);
    }

    static fromRange(range: Range) {
        return new FacetValue(null, null, range);
    }

    static fromMWTitle(mwTitle: MWTitle) {
        return new FacetValue(null, mwTitle, null);
    }

    static fromValue(value: ValueType) {
        return new FacetValue(value, null, null);
    }

    equals(that: FacetValue) {

        return FacetValue.sameValue(this.value, that.value)
            && FacetValue.sameMWTitle(this.mwTitle, that.mwTitle)
            && FacetValue.sameRange(this.range, that.range)
            ;
    }

    withinRange(value: FacetValue) {
        if (this.isNullish(value.range)) return false;
        return FacetValue.withinRange(this.range, value.range);
    }

    containsValueOrMWTitle(value: ValueType | null, mwTitle: MWTitle | null): boolean {

        return (!this.isNullish(this.value) && FacetValue.sameValue(this.value, value))
            || (!this.isNullish(this.mwTitle) && this.mwTitle != null && FacetValue.sameMWTitle(this.mwTitle, mwTitle));

    }

    isNullish(value: any): boolean {
        return value === null || value === undefined;
    }

    toString(): string {
        if (this.range) return this.range.toString();
        return this.mwTitle ? this.mwTitle.title : FacetValue.valueToString(this.value);
    }

    private static valueToString(value: ValueType | null): string {
        if (value === null || value === undefined) return "";
        if (value instanceof Date) return (value as Date).toISOString();
        return (value as ValueType).toString();
    }

    static sameValue(a: ValueType | null, b: ValueType | null): boolean {
        const aNullish = a === null || a === undefined;
        const bNullish = b === null || b === undefined;

        if (aNullish || bNullish) {
            return aNullish && bNullish;
        }
        return (a === b)
            || (a as string) === b as string
            || (a as number) === b as number
            || (a as boolean) === b as boolean
            || ((a instanceof Date) && (b instanceof Date)
                && (a as Date).toUTCString() === (b as Date).toUTCString());
    }

    static sameMWTitle(a: MWTitle | null, b: MWTitle | null): boolean {
        const aNullish = a === null || a === undefined;
        const bNullish = b === null || b === undefined;

        if (aNullish || bNullish) {
            return aNullish && bNullish;
        }
        return (a as MWTitle).equals(b);
    }

    static sameRange(a: Range | null, b: Range | null) {
        const aNullish = a === null || a === undefined;
        const bNullish = b === null || b === undefined;

        if (aNullish || bNullish) {
            return aNullish && bNullish;
        }
        return (a as Range).equals(b as Range);
    }

    static withinRange(a: Range | null, b: Range | null) {
        const aNullish = a === null || a === undefined;
        const bNullish = b === null || b === undefined;

        if (aNullish || bNullish) {
            return aNullish && bNullish;
        }
        return (a as Range).withinRange(b as Range);
    }
}