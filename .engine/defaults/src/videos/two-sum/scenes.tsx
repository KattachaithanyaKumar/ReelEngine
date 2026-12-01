import React from "react";
import {
  ArrayViz,
  BarChart,
  BigNumber,
  CodeBlock,
  HandText,
  KeyValueTable,
  Note,
  Punch,
  Scene,
  SketchBox,
  SwapText,
  Title,
} from "../../components";
import { wordAt } from "../../lib/animation";
import { colors } from "../../theme";

/*
 * Animation timing is synced to narration.txt with wordAt(n) = frame where the n-th
 * word (0-based) of that scene's narration is spoken.
 * Titles/notes go in `header` (pinned — never zoomed); camera moves go in `camera` (stage only).
 */

const NUMS = [2, 7, 11, 15];

// "Two Sum looks easy. But one simple trick takes it from slow to instant."
export const Hook: React.FC = () => (
  <Scene align="start" justify="center" gap={110}>
    <Title text="Two Sum looks easy..." highlight={{ easy: colors.red }} underlineWidth={780} />
    <div style={{ display: "flex", alignItems: "center", gap: 50, alignSelf: "center" }}>
      <BigNumber value="O(n²)" label="slow" color={colors.red} size={130} delay={wordAt(10)} />
      <HandText text="→" size={120} delay={wordAt(11)} />
      <Punch at={wordAt(12) + 6} amount={0.12}>
        <BigNumber value="O(n)" label="instant" color={colors.green} size={130} delay={wordAt(12)} />
      </Punch>
    </div>
  </Scene>
);

// "Given an array of numbers and a target, return the two indices that add up to the target.
//  Here, two plus seven equals nine."
export const Problem: React.FC = () => (
  <Scene
    header={<Note text="find 2 numbers that add up to target" />}
    headerHeight={240}
    camera={[{ at: wordAt(17), scale: 1.12, focus: [540, 930], duration: 30 }]}
    gap={70}
  >
    <ArrayViz
      items={NUMS}
      delay={wordAt(2)}
      steps={[
        { at: wordAt(18), active: [0] },
        { at: wordAt(20), active: [0, 1] },
        { at: wordAt(22), found: [0, 1] },
      ]}
    />
    <BigNumber value={9} label="target" color={colors.blue} delay={wordAt(7)} />
    <SwapText steps={[{ at: wordAt(18), text: "" }, { at: wordAt(19), text: "2 + 7 = 9", color: colors.green }]} />
  </Scene>
);

const BRUTE = `
function twoSum(nums, target) {
  const n = nums.length;
  for (let i = 0; i < n; i++)
    for (let j = i + 1; j < n; j++)
      if (nums[i] + nums[j] === target)
        return [i, j];
}`;

// "The obvious way checks every pair with two loops. That works, but it's O of n squared."
export const Brute: React.FC = () => (
  <Scene header={<Note text="brute force: check every pair" />} align="start" gap={70}>
    <CodeBlock code={BRUTE} delay={8} fontSize={36} steps={[{ at: wordAt(7), lines: [3, 4], zoom: 1.06 }]} />
    <div style={{ alignSelf: "center" }}>
      <Punch at={wordAt(14) + 4}>
        <BigNumber value="O(n²)" label="time" color={colors.red} delay={wordAt(13)} />
      </Punch>
    </div>
  </Scene>
);

// "Instead, walk the array once. For each number, ask: have I already seen its complement?"
export const Idea: React.FC = () => (
  <Scene
    header={<Title text="Walk the array once." highlight={{ "once.": colors.red }} underlineWidth={700} />}
    headerHeight={340}
    align="start"
    gap={90}
  >
    <HandText text="Have I already seen its complement?" size={84} delay={wordAt(9)} highlight={{ "complement?": colors.blue }} />
    <div style={{ alignSelf: "center" }}>
      <SketchBox width={800} height={160} color="yellow" delay={wordAt(13)} seed="formula" label="need = target − num" labelSize={64} />
    </div>
  </Scene>
);

// "Two needs seven. Not seen yet, so store two. Seven needs two. We've seen it at index zero. Done!"
export const Walkthrough: React.FC = () => (
  <Scene
    header={<Note text="target = 9" color={colors.blue} />}
    headerHeight={150}
    camera={[{ at: wordAt(18), scale: 1.06, duration: 20 }]}
    gap={44}
  >
    <ArrayViz
      items={NUMS}
      boxSize={170}
      stagger={0}
      steps={[
        { at: 0, active: [0] },
        { at: wordAt(9), active: [1] },
        { at: wordAt(18), found: [0, 1] },
      ]}
      pointer={{ appearAt: 4, keys: [{ at: 0, index: 0 }, { at: wordAt(9), index: 1 }], label: "i" }}
    />
    <SwapText
      steps={[
        { at: 6, text: "2 needs 7" },
        { at: wordAt(5), text: "not seen → store 2" },
        { at: wordAt(9), text: "7 needs 2" },
        { at: wordAt(14), text: "seen at index 0!", color: colors.green },
        { at: wordAt(18), text: "Done → [0, 1]", color: colors.green },
      ]}
    />
    <Punch at={wordAt(18)} amount={0.06}>
      <KeyValueTable title="seen" headers={["num", "index"]} rows={[{ at: wordAt(7), k: 2, v: 0 }]} lookups={[{ at: wordAt(14), k: 2 }]} />
    </Punch>
  </Scene>
);

const OPTIMAL = `
function twoSum(nums, target) {
  const seen = new Map();
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (seen.has(need))
      return [seen.get(need), i];
    seen.set(nums[i], i);
  }
}`;

// "In code, it's a single loop and a hash map. Compute the complement, check the map,
//  otherwise store the current number and its index."
export const Code: React.FC = () => (
  <Scene header={<Note text="one loop + one hash map" />} align="start" justify="center">
    <CodeBlock
      code={OPTIMAL}
      delay={6}
      fontSize={36}
      steps={[
        { at: wordAt(5), lines: [3] },
        { at: wordAt(9), lines: [2] },
        { at: wordAt(11), lines: [4], zoom: 1.08 },
        { at: wordAt(14), lines: [5, 6], zoom: 1.08 },
        { at: wordAt(17), lines: [7], zoom: 1.08 },
        { at: wordAt(24) + 4 },
      ]}
    />
  </Scene>
);

// "For ten thousand numbers, that's ten thousand steps instead of fifty million."
export const Compare: React.FC = () => (
  <Scene header={<Note text="n = 10,000" />} headerHeight={160}>
    <BarChart
      delay={wordAt(5)}
      stagger={wordAt(9) - wordAt(5)}
      data={[
        { label: "hash map", value: 10_000, display: "10K", color: "green" },
        { label: "two loops", value: 50_000_000, display: "50M", color: "red" },
      ]}
    />
  </Scene>
);

// "Save this for your next interview, and follow for more."
export const Outro: React.FC = () => (
  <Scene align="start" gap={110}>
    <Title text="Save this for your next interview!" highlight={{ "interview!": colors.red }} underlineWidth={760} />
    <div style={{ alignSelf: "center" }}>
      <Punch at={wordAt(8) + 10} amount={0.1}>
        <SketchBox width={660} height={150} color="green" delay={wordAt(7)} seed="follow" label="Follow for more →" labelSize={64} />
      </Punch>
    </div>
  </Scene>
);
