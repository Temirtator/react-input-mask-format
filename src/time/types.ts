export interface TimeFormatOptions {
  separator?: string;
  seconds?: boolean;
}

export interface TimeFormatValues {
  value: string;
  formattedValue: string;
  complete: boolean;
  hours: number | undefined;
  minutes: number | undefined;
  seconds: number | undefined;
}
