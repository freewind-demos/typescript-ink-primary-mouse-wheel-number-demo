// SGR 鼠标滚轮事件
export type WheelEventInfo = {
  button: number;
  column: number;
  row: number;
};

// 启用 SGR 鼠标上报
export const enableMouseSequence = "\u001B[?1000h\u001B[?1006h";
// 关闭 SGR 鼠标上报
export const disableMouseSequence = "\u001B[?1000l\u001B[?1006l";

// 解析 SGR 滚轮序列（useInput 可能已剥掉 ESC 前缀）
export const parseWheelEvents = (chunk: string): WheelEventInfo[] => {
  return [...chunk.matchAll(/(?:\u001B)?\[<(\d+);(\d+);(\d+)[mM]/g)]
    .map((match) => ({
      button: Number(match[1]),
      column: Number(match[2]),
      row: Number(match[3]),
    }))
    .filter((event) => event.button === 64 || event.button === 65);
};

// 全局滚轮改数字
export type GlobalWheelNumberTarget = {
  value: number;
  onValueChange: (value: number) => void;
  onWheel?: (event: WheelEventInfo) => void;
  step?: number;
  min?: number;
  max?: number;
};

// 任意位置滚轮：64 变大，65 变小；不做 hit test
export const handleGlobalWheelNumber = (
  input: string,
  target: GlobalWheelNumberTarget,
): WheelEventInfo | undefined => {
  const events = parseWheelEvents(input);
  if (events.length === 0) {
    return undefined;
  }

  const step = target.step ?? 1;
  const min = target.min ?? Number.MIN_SAFE_INTEGER;
  const max = target.max ?? Number.MAX_SAFE_INTEGER;
  const event = events[events.length - 1]!;
  const delta = event.button === 64 ? step : -step;
  const next = Math.min(max, Math.max(min, target.value + delta));

  if (next !== target.value) {
    target.onValueChange(next);
  }

  target.onWheel?.(event);
  return event;
};
