import { Inject, Injectable } from '@nestjs/common';
import { ICS_MQTT_CLIENT, IPCC_MQTT_CLIENT } from 'src/mqtt/mqtt.providers';
import { SttRepository } from './stt.repository';
import { ConfigService } from '@nestjs/config';
import { ApiService } from 'src/api/api.service';
import { LogService } from 'src/common/util/log.service';
import { upperCase } from 'lodash';


@Injectable()
export class SttService {
    private target:any[] = []
    constructor(
        @Inject(IPCC_MQTT_CLIENT) private readonly ipccMqtt,
        @Inject(ICS_MQTT_CLIENT) private readonly icsMqtt,
        private readonly sttRepository:SttRepository,
        private readonly configService:ConfigService,
        private readonly apiService:ApiService,
        private readonly logService:LogService
    ){
        this.ipccMqtt.on('message',this.handleIpccMessage.bind(this)),
        this.icsMqtt.on('message',this.handleIcsMessage.bind(this))
    }

    
    /**
     * STT(IPCC) 엔진 메시지 수신부
     * @param topic 
     * @param message 
     */
    private async handleIpccMessage(topic:string,message:Buffer){
        const data = JSON.parse(message.toString())
        // const sttPath:any = await this.sttRepository.getSttPath();
        let topicArr,projCd,uid,ioDivi,speaker;
        topicArr = topic.split('/') 
        // if(sttPath.data && sttPath.data.sttPath !== ''){
            projCd = topicArr[2].split(':')[0].toUpperCase()
            uid = topicArr[2].split(':')[1]
            ioDivi= topicArr[3]
            speaker = topicArr[4]
        // }else{
        //     uid = topicArr[2]
        //     ioDivi= topicArr[3]
        //     speaker = topicArr[4]
        // }
        const callStartDate = data.group_recv
        const callEndDate = data.chunk_fini
        if(data.state.startsWith('cut') && data['real-time'] && data['real-time'] !== ''){
            const dataObj = {
                id:'',
                uid,
                sttSeq:data.order,
                speaker,
                data: (data['real-time'] && data['real-time'] !== '') ? data['real-time'] : '',
                callStartDate,
                callEndDate,
                duration:data.segment,
                block:'',
                tipId:data.tip_id
            }

            await this.setSttData(dataObj)
            const getParams = {gb:'01',projCd,uid:dataObj.uid}
            const sttRes:any = await this.sttRepository.getSttData(getParams)
            if(sttRes.code === 'OK'){
                const _params = {gb:'ics',topic:`${projCd}/stt/${dataObj.uid}`,data:sttRes.data}
                this.pubMessage(_params)
            }else{
                const logText = `stt data 저장 실패[${dataObj.uid}] =>${sttRes.message}`
                this.logService.write(logText,'ERROR')
            }
        }else if(data.state.startsWith('finish')){
            let memoryDataArr = this.target.filter((d)=> { return d.uid === uid})
            let memoryData = {} as any
            if(memoryDataArr.length > 0){
                memoryData = memoryDataArr[0]
                if(!memoryData.customer && speaker === 'customer'){
                    memoryData.customer = true
                }
                if(!memoryData.agent && speaker === 'agent'){
                    memoryData.agent = true
                }
                if(!memoryData.agent && speaker === 'voicebot'){
                    memoryData.voicebot = true
                }
    
                if((memoryData.customer && memoryData.agent) ||  (memoryData.customer && memoryData.voicebot)){
                    let _data ={
                        request_id : `${uid}_${new Date().getTime()}`,
                        call_uid:uid,
                        proj_cd:projCd
                    }
                    let environment = `${projCd}_TA_URL` 
                    let url = `${process.env[environment]}`
                    const options = {
                        method:'POST',
                        url : `${url}/process_call`,
                        data:_data
                    }
                    let taLogText = `[TA] [${uid}]  [options] =>${JSON.stringify(options)}`
                    this.logService.write(taLogText,'INFO')
                    
        
                    try{
                        const response =  await this.apiService.sendAxios(options)
                        taLogText =  `ta response =>${JSON.stringify(response)}`
                        let data = {} as any
                        let _params = {} as any
                        if(response.data.successYN){
                            data = response.data.data 
                            data.code = 'OK'
                            _params = {
                                data ,
                                topic : `${projCd}/stt/ta`,
                                gb:'ics'
                            }                
                        }else{
                            const logText = `Ta Summary Fail Call Fail[${uid}]: ${response.error}`
                            this.logService.write(logText,'ERROR')
                            data.code = 'NG'
                            _params = {
                                data,
                                topic:`${projCd}/stt/ta`,
                                gb:'ics'
                            }
                        }
                        await this.pubMessage(_params)
                        this.target =  this.target.filter(item => item.uid !== uid)
                    }catch(error){
        
                        const logText = `Ta Summary Fail Call Fail[${uid}]: ${error}`
                        this.logService.write(logText,'ERROR')
                        data.code = 'NG'
                        const _params = {
                            data,
                            topic:`stt/ta`,
                            gb:'ics'
                        }
                    }
                }else{
                    this.target = this.target.map(item =>item.uid === uid ? memoryData : item);
                }

            }else{
                let customer = (speaker === 'customer') ? true : false
                let agent = (speaker === 'agent') ? true :false
                let voicebot = (speaker === 'voicebot') ? true : false
                const data = {uid,customer,agent,voicebot}
                console.info(`push data =>${JSON.stringify(data)}`)
                this.target.push(data)
            }
        }
    }

    /**
     * Omni 메시지 수신부
     * @param topic 
     * @param message 
     */
    private async handleIcsMessage(topic:string,message:Buffer){               
        // const projCd = process.env.PROJ_CD.toUpperCase()
        // const sttPath:any = await this.sttRepository.getSttPath();
        // const projCd = sttPath.data && sttPath.data.sttPath !== '' ? `${sttPath.data.sttPath.toUpperCase()}/` :''
        const _message = JSON.parse(message.toString())
        const projCd = _message.projCd
        // const projCd = topic.split('/')[0].toUpperCase()
        if(topic ===  `${projCd}stt/sendMessage`){
            this.sendMessage(_message)
        }else if(topic === `${projCd}stt/sttAdmReq`){
            this.sttAdmReq(_message)
        }else if(topic === `${projCd}stt/callEnd`){
            this.callEnd(_message)
        }else if (topic === `${projCd}stt/tutorComplete`){
            this.tutorComplte(_message)
        }

    }


    /**
     * Omni 코칭 메시지 전달
     * @param data 
     */
    async sendMessage(data){
        const dataObj = {
            id:'',
            uid:data.uid,
            sttSeq:'',
            speaker:'support',
            data:data.data,
            callStartDate:data.callStartDate,
            callEndDate:data.callEndDate,
            duration:'',
            block:''
        }

        if(data.userId) {
            dataObj["userId"] = data.userId;
        }

        await this.setSttData(dataObj)
        // console.info('support data',dataObj)
        const _data = {gb:'01',projCd:data.projCd,uid:dataObj.uid,userId:''}
        const getSttRes:any = await  this.getSttData(_data)
        const _params = {gb:'ics',topic:`${data.projCd}/stt/${_data.uid}`,data:getSttRes.data}
        this.pubMessage(_params)
    }



    /**
     * 코칭요청
     * @param params 
     */
    async sttAdmReq(params){
        const handleParams:any = {topic:params.topic,pubId:params.pubId};
        console.info("params",params);
        try{
            const res:any = await this.sttRepository.chatAdmReq(params)
            if(res.code == "OK") {
                res["reqtype"]  = params.reqtype;
                res["adminid"]  = params.adminid;

                handleParams["res"]      = res;
                handleParams['gb'] = 'ics'
                handleParams["topic"] = `${params.projCd}/stt/callback`
                await this.pubMessage(handleParams);

                const pubHandleParmas = {
                    topic : `${params.projCd}stt/sttAdmReq_${params.adminid}`,
                    gb : "ics",
                    data : {targetid : params.targetid,adminid : params.adminid}
                }
                //요청 들어온거 알림.. 나중에 필요하면 sub 하고 아니면 안해도됨..
                await this.pubMessage(pubHandleParmas);
            }else{
                const message = res.message||"";
                throw new Error(message);
            }
        }catch(e){
            handleParams["error"] = e + "";
            handleParams['topic'] = `${params.projCd}/stt/error`
            handleParams['gb'] ='ics'
            await this.pubMessage(handleParams)
        }
    }

    /**
     * 통화종료 Omni 전달
     * @param params 
     */
    async callEnd(params){
        var uid = params.uid;
        const handleParams:any = {pubId:params.pubId,
                topic : `${params.projCd}/stt/callEnd_${uid}`,
                gb : "ics",
                uid
        };
        await this.pubMessage(handleParams);
    }

    /**
     * 튜터 완료
     * @param params 
     */
    async tutorComplte(params){
        const payload = {uid:params.uid,proj_cd:params.projCd}
        const url = `${process.env.TA_URL}/tutor_complete`;
        const options = {
            method:'POST',
            url,
            data:payload
        }
        let logText = `[QA] [${params.uid}]  [options] =>${JSON.stringify(options)}`
        this.logService.write(logText,'INFO')
        try{
            const reponse = await this.apiService.sendAxios(options)
            console.info(`turor response =>${JSON.stringify(reponse)}`)
            const _payload = {topic:`${params.projCd}/stt/tutorQa_${params.uid}`,gb:'ics',data:reponse.data}
            await this.pubMessage(_payload)
        }catch(error){
            const logText = `[QA][${params.uid}][ERROR] =>${JSON.stringify(error)}`
            this.logService.write(logText,'ERROR')  
        }

    }

    /**
     * 초기에 Master STT Server 에서 하기로 했던 설계 시 (지금 운영에 안씀)
     * @param params 
     * @returns 
     */
    async setSttMaster(params){
        return await this.sttRepository.setSttMaster(params)
    }


    /**
     * STT 테이블 데이터 저장
     * @param params 
     * @returns 
     */
    async setSttData(params){
        return await this.sttRepository.setSttData(params)
    }

    /**
     * STT 테이블 조회
     * @param params 
     * @returns 
     */
    async getSttData(params){
        return await this.sttRepository.getSttData(params)
    }


    /**
     * MQTT Pub 
     * @param params 
     */
    async pubMessage(params){
        if(params.gb ==='ics'){   
            // const sttPath:any = await this.sttRepository.getSttPath();
            // const topic = (sttPath.data && sttPath.data.sttPath !== '') ? `${sttPath.data.sttPath}/${params.topic}` : params.topic;
            const topic = params.topic
            const data = ("data" in params) ?  params.data : params;
            const logText =`[STT PUB][${topic}] : ${JSON.stringify(data)}`
            await this.logService.write(logText,'INFO')
            this.icsMqtt.publish(topic,JSON.stringify(data));
        }else{
            this.ipccMqtt.publish(params.topic,JSON.stringify(params.data||{}))
        }
    }


    /**
     * Omni STT Path 조회
     * @returns 
     */
    async getSttPath(){
        const respponse = await this.sttRepository.getSttPath()
        return respponse
    }

}

