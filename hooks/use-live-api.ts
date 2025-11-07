/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import { MutableRefObject, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { GenAILiveClient } from '../../lib/genai-live-client';
import { LiveConnectConfig, Modality, LiveServerToolCall } from '@google/genai';
import { AudioStreamer } from '../../lib/audio-streamer';
import { audioContext } from '../../lib/utils';
import VolMeterWorket from '../../lib/worklets/vol-meter';
import { useLogStore, useSettings } from '@/lib/state';
import { ToolContext, toolRegistry } from '@/lib/tools/tool-registry';


export type UseLiveApiResults = {
 client: GenAILiveClient;
 setConfig: (config: LiveConnectConfig) => void;
 config: LiveConnectConfig;
 audioStreamer: MutableRefObject<AudioStreamer | null>;
 connect: () => Promise<void>;
 disconnect: () => void;
 connected: boolean;
 volume: number;
};


export function useLiveApi({
 apiKey,
 geocoder,
 placesLib,
 visualizationLib,
}: {
 apiKey: string;
 geocoder: google.maps.Geocoder | null;
 placesLib: google.maps.PlacesLibrary | null;
 visualizationLib: google.maps.VisualizationLibrary | null;
}): UseLiveApiResults {
 const { model } = useSettings();
 const client = useMemo(() => new GenAILiveClient(apiKey, model), [apiKey, model]);
 const audioStreamerRef = useRef<AudioStreamer | null>(null);
 const [volume, setVolume] = useState(0);
 const [connected, setConnected] = useState(false);
 const [config, setConfig] = useState<LiveConnectConfig>({});

 // register audio for streaming server -> speakers
 useEffect(() => {
   if (!audioStreamerRef.current) {
     audioContext({ id: 'audio-out' }).then((audioCtx: AudioContext) => {
       audioStreamerRef.current = new AudioStreamer(audioCtx);
       audioStreamerRef.current
         .addWorklet<any>('vumeter-out', VolMeterWorket, (ev: any) => {
           setVolume(ev.data.volume);
         })
         .catch(err => {
           console.error('Error adding worklet:', err);
         });
     });
   }
 }, []);

 // This effect sets up the main event listeners for the GenAILiveClient.
 useEffect(() => {
   const onOpen = () => setConnected(true);
   
   const onClose = (event: CloseEvent) => {
     setConnected(false);
     stopAudioStreamer();
     let reason = "Session ended. Press 'Play' to start a new session.";
     if(event.reason) {
      reason += ` Reason: ${event.reason}`;
     }
     useLogStore.getState().addTurn({
         role: 'system',
         text: reason,
         isFinal: true,
       });
   };

   const stopAudioStreamer = () => {
     if (audioStreamerRef.current) {
       audioStreamerRef.current.stop();
     }
   };

   const onInterrupted = () => {
    stopAudioStreamer();
    const { updateLastTurn, turns } = useLogStore.getState();
    const lastTurn = turns[turns.length - 1];
    if (lastTurn && !lastTurn.isFinal) {
      updateLastTurn({ isFinal: true });
    }
   };

   const onAudio = (data: ArrayBuffer) => {
     if (audioStreamerRef.current) {
       audioStreamerRef.current.addPCM16(new Uint8Array(data));
     }
   };

   const onToolCall = async (toolCall: LiveServerToolCall) => {
     useLogStore.getState().setIsAwaitingFunctionResponse(true);
     try {
       const functionResponses: any[] = [];
       const toolContext: ToolContext = {
         geocoder,
         placesLib,
         visualizationLib
       };

       for (const fc of toolCall.functionCalls) {
         const triggerMessage = `Executing command: **${
           fc.name
         }**\n\`\`\`json\n${JSON.stringify(fc.args, null, 2)}\n\`\`\``;
         useLogStore.getState().addTurn({
           role: 'system',
           text: triggerMessage,
           isFinal: true,
         });

         let toolResponse: any = 'Command executed successfully.';
         try {
           const toolImplementation = toolRegistry[fc.name];
           if (toolImplementation) {
             toolResponse = await toolImplementation(fc.args, toolContext);
           } else {
             toolResponse = `Unknown command: ${fc.name}.`;
           }
         } catch (error: any) {
           toolResponse = `Error executing command ${fc.name}: ${error.message}`;
           console.error(toolResponse, error);
         }
          functionResponses.push({
            id: fc.id,
            name: fc.name,
            response: { result: toolResponse },
          });
       }
        client.sendToolResponse({ functionResponses });

     } finally {
       useLogStore.getState().setIsAwaitingFunctionResponse(false);
     }
   };

   client.on('open', onOpen);
   client.on('close', onClose);
   client.on('interrupted', onInterrupted);
   client.on('audio', onAudio);
   client.on('toolcall', onToolCall);

   return () => {
     client.off('open', onOpen);
     client.off('close', onClose);
     client.off('interrupted', onInterrupted);
     client.off('audio', onAudio);
     client.off('toolcall', onToolCall);
   };
 }, [client, geocoder, placesLib, visualizationLib]);


 const connect = useCallback(async () => {
   if (!config) {
     throw new Error('config has not been set');
   }
   useLogStore.getState().clearTurns();
   client.disconnect();
   await client.connect(config);
 }, [client, config]);


 const disconnect = useCallback(async () => {
   client.disconnect();
   setConnected(false);
 }, [setConnected, client]);


 return {
   client,
   config,
   setConfig,
   connect,
   connected,
   disconnect,
   volume,
   audioStreamer: audioStreamerRef,
 };
}
