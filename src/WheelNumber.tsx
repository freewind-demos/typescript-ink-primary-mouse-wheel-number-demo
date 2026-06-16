import { Box, Text } from "ink";
import { type FC } from "react";

// 数字展示组件入参
export type WheelNumberProps = {
  // 当前值
  value: number;
};

// 只负责展示数字，滚轮在 App 层全局接收
export const WheelNumber: FC<WheelNumberProps> = ({ value }) => {
  return (
    <Box borderStyle="round" borderColor="cyan" paddingX={3} paddingY={1} width={18}>
      <Text bold color="cyan">
        {value}
      </Text>
    </Box>
  );
};
