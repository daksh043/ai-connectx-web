import { BorderBeam as BaseBorderBeam } from "border-beam";
import { useReducedMotion } from "motion/react";
export function BorderBeam({ active = true, staticColors = false, ...props }) {
    const prefersReducedMotion = useReducedMotion();
    return (<BaseBorderBeam {...props} active={!prefersReducedMotion && active} staticColors={Boolean(prefersReducedMotion || staticColors)}/>);
}
export default BorderBeam;
