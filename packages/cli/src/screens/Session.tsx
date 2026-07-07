import { useParams } from "react-router";
import { SessionShell } from "../components/session-shell";

export function Sessiom() {
    const { id } = useParams();

    return (
        <SessionShell onSubmit={() => {}} inputDisabled loading />
    )
}