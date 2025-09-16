import { NumberInput, Stat, StatLabel } from "@chakra-ui/react";

export const TaskStat = ({
  label,
  value,
  color,
}: {
  label: string;
  value: number;
  color: string;
}) => (
  <Stat>
    <StatLabel>{label}</StatLabel>
    <NumberInput color={color}>{value || 0}</NumberInput>
  </Stat>
);
