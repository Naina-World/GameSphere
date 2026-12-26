import PostList from "../components/posts/PostList";
import { getSaved } from "../services/postService";

const SavedPage = () => (
    <div className="mx-auto max-w-2xl space-y-4 px-4 py-6">
        <h1 className="text-2xl font-semibold tracking-tight">Saved</h1>
        <PostList fetchPage={getSaved} savedOnly />
    </div>
);

export default SavedPage;
