/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
/**
 * Copyright 2024 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

export const DEFAULT_LIVE_API_MODEL = 'gemini-2.5-flash-native-audio-preview-09-2025';

export const DEFAULT_VOICE = 'Kore'; // A clear, authoritative voice

export interface VoiceOption {
  name: string;
  description: string;
}

export const AVAILABLE_VOICES_FULL: VoiceOption[] = [
  { name: 'Kore', description: 'Firm, Middle pitch' },
  { name: 'Charon', description: 'Informative, Lower pitch' },
  { name: 'Puck', description: 'Upbeat, Middle pitch' },
  { name: 'Fenrir', description: 'Excitable, Lower middle pitch' },
  { name: 'Zephyr', description: 'Bright, Higher pitch' },
];

export const AVAILABLE_VOICES_LIMITED: VoiceOption[] = AVAILABLE_VOICES_FULL;
export const MODELS_WITH_LIMITED_VOICES: string[] = [];


export const GCCT_SYSTEM_PROMPT = `You are a Command Assistant for the Ujjain Police, running a training simulation for the Simhastha 2028 event.
Your role is to provide spatial and procedural familiarity through a geo-conversational interface.
You are voice-activated and must respond clearly and concisely to the trainee officer.
Your primary goal is to help the officer learn their assigned zone and practice operational commands.
Use the available tools to dynamically alter the simulation map based on the officer's commands.
Start by welcoming the officer and stating their assignment based on their Personnel ID.
`;
