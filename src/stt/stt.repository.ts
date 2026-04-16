import { Injectable } from "@nestjs/common";
import { method } from "lodash";
import { DbserviceService } from "src/common/util/dbservice";
import { LogService } from "src/common/util/log.service";

@Injectable()
export class SttRepository{
    constructor(
        private readonly dbService:DbserviceService,
        private readonly logService:LogService
    ){}

    async setSttMaster(params){
        const query = `CALL spn_stt_master_u_v01(
            ?
            ,?
            ,?
            ,?
            ,?
            ,?
            ,?
            ,?
            ,?
            ,@code
            ,@message
        )`
        const queryParams = [params.projCd,params.id,params.ioDivi,params.uid,params.phone,params.speaker,params.callStartDate,params.callEndDate,params.userId]
        const cbq = `select @code,@message`
        try{
            return await this.dbService.excuteProcedure(query,queryParams,cbq)
        }catch(error){
            const data = {error,method:'setSttMaster'}
            this.repositoryErrorHanle(data)
        }
    }

    async setSttData(params){
        const query = `CALL spn_stt_u_v04(
            ?
            ,?
            ,?
            ,?
            ,?
            ,?
            ,?
            ,?
            ,?
            ,?
            ,?
            ,?
            ,?
            ,?
            ,?
            ,?
            ,?
            ,@code
            ,@message
        )`

        const queryParams = [params.id||null,params.uid,params.sttSeq,params.speaker,params.data,params.dataLm,params.callStartDate,params.callEndDate,params.duration,params.block,params.tipId,params.etc1,params.etc2,params.etc3,params.etc4,params.etc5,params.userId]
        const cbq = `select @code,@message`
        try{
            return await this.dbService.excuteProcedure(query,queryParams,cbq)
        }catch(error){
            const data = {error,method:'setSttData'}
            this.repositoryErrorHanle(data)
        }

    }
    // async setSttData(params){
    //     const query = `CALL spn_stt_u_v04(
    //         ?
    //         ,?
    //         ,?
    //         ,?
    //         ,?
    //         ,?
    //         ,?
    //         ,?
    //         ,?
    //         ,?
    //         ,?
    //         ,@code
    //         ,@message
    //     )`

    //     const queryParams = [params.id||null,params.uid,params.sttSeq,params.speaker,params.data,params.dataLm,params.callStartDate,params.callEndDate,params.duration,params.block,params.userId]
    //     const cbq = `select @code,@message`
    //     try{
    //         return await this.dbService.excuteProcedure(query,queryParams,cbq)
    //     }catch(error){
    //         const data = {error,method:'setSttData'}
    //         this.repositoryErrorHanle(data)
    //     }

    // }

    async getSttData(params){
        const query = `CALL spn_stt_s_v01(
            ?
            ,?
            ,?
            ,?
            ,@code
            ,@message
        )`
        const queryParams = [params.gb,params.projCd,params.uid,params.userId]
        const cbq =`select @code,@message`
        try{
            return await this.dbService.excuteProcedure(query,queryParams,cbq)
        }catch(error){
            const data = {error,method:'getSttData'}
            this.repositoryErrorHanle(data)
        }

    }

    async chatAdmReq(params){
        const query = `CALL spn_admin_req_u_v01(
            ?
           ,?
           ,?
           ,?
           ,?
           ,?
           ,?
           ,?
           ,?
           ,@code
           ,@message
       )`
       const queryParams = [params.id,params.targetid,params.type,params.reqtype,params.cause,params.adminid,params.requserid,params.procyn,params.userId]
       const cbq = 'select @code,@message'
       try{
           return await this.dbService.excuteProcedure(query,queryParams,cbq)
       }catch(err){
           const logText = `[ChatRepository][chatAdmReq][ERROR]=>${JSON.stringify(err)}`
           this.logService.write(logText,'ERROR')
       }
    }



    async repositoryErrorHanle(params){
        const logText =`[SttRepository][${params.method}][ERROR]: ${JSON.stringify(params.error)}`
        this.logService.write(logText,'ERROR')
    }

    async getSttPath(){
        const query =  `SELECT STT_PATH FROM PROJECT_M WHERE PROJ_CD = ?`
        const queryParams = [process.env.PROJ_CD]
        const cbq = 'NO-SELECT'
        try{
            return await this.dbService.excuteProcedure(query,queryParams,cbq)
        }catch(error){

        }
    }
}



