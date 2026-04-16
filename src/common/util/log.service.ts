import { Inject, Injectable } from "@nestjs/common";
import { WINSTON_MODULE_PROVIDER } from "nest-winston";
import { Logger as WinstonLogger} from 'winston'

@Injectable()
export class LogService{
    constructor(
        @Inject(WINSTON_MODULE_PROVIDER) private readonly logger: WinstonLogger
    ){}

    async write(logText,type){
        if(type  == 'ERROR'){
            this.logger.error(logText)
        }else{
            this.logger.info(logText)
        }
    }
}