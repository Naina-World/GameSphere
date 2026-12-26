import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { MessageSquare } from "lucide-react";
import { chipButton } from "../appStyles";
import { createChat } from "../../services/chatService";
import { useChat } from "../../context/ChatContext";

const MessageButton = ({ userId }) => {
    const navigate = useNavigate();
    const { refresh } = useChat();
    const [busy, setBusy] = useState(false);
    const [failed, setFailed] = useState(false);

    const open = async () => {
        setBusy(true);
        try {
            const { conversation } = await createChat({ userId });
            await refresh();
            navigate(`/messages/${conversation.id}`);
        } catch {
            setFailed(true);
            setBusy(false);
        }
    };

    return (
        <button type="button" onClick={open} disabled={busy} className={chipButton}>
            <MessageSquare size={15} aria-hidden="true" />
            {failed ? "Try again" : "Message"}
        </button>
    );
};

export default MessageButton;
