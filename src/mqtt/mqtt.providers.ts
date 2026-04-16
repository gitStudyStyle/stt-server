import { Provider } from '@nestjs/common';
import * as mqtt from 'mqtt';

export const ICS_MQTT_CLIENT = 'ICS_MQTT_CLIENT';
export const IPCC_MQTT_CLIENT = 'IPCC_MQTT_CLIENT';

export const mqttProviders: Provider[] = [
  {
    provide: ICS_MQTT_CLIENT,
    useFactory: () => {
      const client = mqtt.connect({
        host: process.env.MQTT_HOST,
        port: +process.env.MQTT_PORT,
      });
      client.on('connect', () => {
        console.info(`ICS MQTT [${process.env.MQTT_HOST}] Connected`)
        client.subscribe('stt/#');
        const projCdArr = process.env.PROJ_CD_ARR.split(',')
        if(projCdArr.length > 0){
          projCdArr.forEach(projCd=>{
              client.subscribe(`${projCd}/#`)
          })
        }
        client.subscribe(`${process.env.PROJ_CD}/#`)
      });
      return client;
    },
  },
  {
    provide: IPCC_MQTT_CLIENT,
    useFactory: () => {
      const client = mqtt.connect({
        host: process.env.IPCC_MQTT_HOST,
        port: +process.env.IPCC_MQTT_PORT,
      });
      client.on('connect', () => {
        console.log(`IPCC MQTT [${process.env.IPCC_MQTT_HOST}] Connected`);
        client.subscribe('/asr-result/#',(err)=>{

        })
        // client.subscribe('asr/')

        // client.subscribe('ipcc/topic', (err) => {
        //   if (err) {
        //     console.error('IPCC MQTT Subscription Error:', err);
        //   } else {
        //     console.log('IPCC MQTT Subscribed to ipcc/topic');
        //   }
        // });
      });
      return client;
    },
  },
];
