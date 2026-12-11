import { useEffect } from "react";
import { SpaceTrash } from "./components/SpaceTrash";
import { SoundManager } from "./components/SoundManager";
import "@fontsource/inter";

function App() {
  return (
    <>
      <SpaceTrash />
      <SoundManager />
    </>
  );
}

export default App;
