import { BufferSource, BufferTarget, Conversion, Input, MP4, Mp4OutputFormat, Output } from "mediabunny";

// Combine video-only fMP4 + optional audio-only fMP4 into one regular MP4 (without re-encoding)
export async function muxRecording(videoBytes, audioBytes) {
	const output = new Output({ format: new Mp4OutputFormat(), target: new BufferTarget() });
	const conversions = [];
	for (const bytes of [videoBytes, audioBytes].filter(Boolean)) {
		const input = new Input({ source: new BufferSource(bytes), formats: [MP4] });
		conversions.push(await Conversion.init({ input, output, composable: true }));
	}
	await output.start();
	await Promise.all(conversions.map((conversion) => conversion.execute()));
	await output.finalize();
	return new Uint8Array(output.target.buffer);
}
