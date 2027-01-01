// The Acid Quest: join the party from a phone (/q/:code)
import JoinApp from "../quest/join_app";

const root = document.getElementById("quest-join");
if (root) new JoinApp(root, root.dataset.code);
