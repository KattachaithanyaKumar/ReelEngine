import React from "react";
import { ArrayViz, BigNumber, CircleMark, FlowDiagram, Note, Scene, StepList, Title } from "../../components";
import { wordAt } from "../../lib/animation";
import { colors } from "../../theme";

// "When you open a website, your browser sends a request to the server, which asks the database, and sends the page back."
export const Flow: React.FC = () => (
  <Scene
    header={<Note text="what happens when you open a site?" />}
    headerHeight={240}
    camera={[
      { at: wordAt(13), scale: 1.25, focus: [560, 1080], duration: 30 },
      { at: wordAt(19), scale: 1, duration: 30 },
    ]}
  >
    <FlowDiagram
      width={900}
      height={820}
      nodes={[
        { id: "browser", label: "Browser", x: 450, y: 90, color: "blue", at: wordAt(5) },
        { id: "server", label: "Server", x: 230, y: 430, color: "green", at: wordAt(10) },
        { id: "db", label: "Database", x: 630, y: 730, color: "yellow", at: wordAt(14) },
      ]}
      edges={[
        { from: "browser", to: "server", at: wordAt(7), label: "request" },
        { from: "server", to: "db", at: wordAt(13), label: "query" },
        { from: "server", to: "browser", at: wordAt(19), label: "page", bow: 0.25, color: colors.green },
      ]}
      focus={[
        { at: wordAt(10), id: "server" },
        { at: wordAt(14), id: "db" },
        { at: wordAt(19), id: "browser" },
      ]}
    />
  </Scene>
);

// "An array lives in one block of memory. Each index is just an offset from the base address."
export const Memory: React.FC = () => (
  <Scene header={<Note text="index = offset in slots" />} headerHeight={180} gap={60}>
    <BigNumber
      label="address"
      steps={[
        { at: 0, value: 100 },
        { at: wordAt(10), value: 104 },
        { at: wordAt(13), value: 108 },
      ]}
    />
    <div style={{ position: "relative" }}>
      <ArrayViz
        items={[
          { label: "Apple", sub: "100" },
          { label: "Banana", sub: "104" },
          { label: "Mango", sub: "108" },
        ]}
        boxSize={240}
        labelSize={52}
        delay={wordAt(2)}
        bracket={{ index: 0, label: "base = 100", at: wordAt(15) }}
        pointer={{ keys: [{ at: wordAt(8), index: 0 }, { at: wordAt(10), index: 1 }, { at: wordAt(13), index: 2 }] }}
      />
      <CircleMark cx={120} cy={184} rx={160} ry={150} delay={wordAt(16)} />
    </div>
  </Scene>
);

// "So remember three things. Arrays are contiguous. Indexing is instant. And inserting in the middle is slow."
export const Steps: React.FC = () => (
  <Scene header={<Title text="Remember 3 things" underlineWidth={640} />} headerHeight={340} align="start">
    <StepList
      delay={wordAt(4)}
      stagger={wordAt(4)}
      items={["Arrays are contiguous", "Indexing is O(1)", "Middle insert is O(n)"]}
      active={[
        { at: wordAt(4), index: 0 },
        { at: wordAt(7), index: 1 },
        { at: wordAt(10), index: 2 },
      ]}
    />
  </Scene>
);
