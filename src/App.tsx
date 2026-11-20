import { Icon } from "@iconify/react";
import { Button } from "./ui/Button";

function App() {
  return (
    <div>
      <h1>Phasellus ultrices nulla quis nibh</h1>
      <Icon icon="local:pot" />
      <Button variant="secondary" startIconName="pot" endIconName="caret-right">
        Placeholder
      </Button>
    </div>
  );
}

export default App;
