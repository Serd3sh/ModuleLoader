export enum LogLevel { 
	Off, 
	Debug 
}

export type LogSettings = {
	level: LogLevel,
	stream: NodeJS.WriteStream
}

let config: LogSettings = {
	level: LogLevel.Off,
	stream: process.stdout
}

export function setLogSettings(newSettings: Partial<LogSettings>) {
	config = { ...config, ...newSettings }
}

export function debug(msg: string) {
	if (config.level > LogLevel.Off)
		config.stream.write(`[module-loader] ${msg}\n`)
}