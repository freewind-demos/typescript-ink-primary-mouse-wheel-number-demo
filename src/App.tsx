import { Box, Text, useApp, useInput, useStdout } from "ink";
import { type FC, useEffect, useRef, useState } from "react";
import {
  disableMouseSequence,
  enableMouseSequence,
  handleGlobalWheelNumber,
  type GlobalWheelNumberTarget,
  type WheelEventInfo,
} from "./mouseWheel.js";
import { WheelNumber } from "./WheelNumber.js";

const step = 1;
const min = 0;
const max = 999;

// primary buffer 主界面：全局滚轮改数字
export const App: FC = () => {
  // 当前数字
  const [value, setValue] = useState(50);
  // 最近一次滚轮事件，便于验证全局接收
  const [lastWheel, setLastWheel] = useState<string>("尚未收到滚轮");
  // 退出 CLI
  const { exit } = useApp();
  // stdout 写鼠标控制序列
  const { stdout } = useStdout();
  // 滚轮目标 ref，避免 useInput 闭包陈旧
  const wheelTargetRef = useRef<GlobalWheelNumberTarget | null>(null);

  // 同步滚轮目标
  wheelTargetRef.current = {
    value,
    onValueChange: setValue,
    onWheel: (event: WheelEventInfo) => {
      const direction = event.button === 64 ? "up" : "down";
      setLastWheel(`${direction} @ ${event.column},${event.row}`);
    },
    step,
    min,
    max,
  };

  // 进入时开 SGR 鼠标，退出时关闭
  useEffect(() => {
    stdout.write(enableMouseSequence);
    return () => {
      stdout.write(disableMouseSequence);
    };
  }, [stdout]);

  // 全局滚轮 + 键盘微调 + q 退出
  useInput((input, key) => {
    const target = wheelTargetRef.current;
    if (target) {
      handleGlobalWheelNumber(input, target);
    }

    if (key.upArrow) {
      setValue((current) => Math.min(max, current + step));
      return;
    }

    if (key.downArrow) {
      setValue((current) => Math.max(min, current - step));
      return;
    }

    if (input === "q") {
      exit();
    }
  });

  return (
    <Box flexDirection="column">
      <Text bold color="green">
        primary buffer · 全局滚轮数字
      </Text>
      <Text dimColor>终端任意位置滚轮：上变大，下变小 · 不做 hit test · ↑↓ 微调 · q 退出</Text>
      <Text> </Text>
      <WheelNumber value={value} />
      <Text dimColor>last wheel: {lastWheel}</Text>
      <Text> </Text>
      <Text dimColor>上面是你终端原有的 scrollback，本程序只占底部几行。</Text>
    </Box>
  );
};
