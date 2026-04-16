import { Injectable } from '@nestjs/common';
import { FileRepository } from './file.repository';
import * as _ from 'lodash'
import { ApiService } from 'src/api/api.service';
import { ConfigService } from '@nestjs/config';
import * as FormData from 'form-data'
import { LogService } from 'src/common/util/log.service';


@Injectable()
export class FileService {
    constructor(
        private readonly fileRepository:FileRepository,
        private readonly apiService:ApiService,
        private readonly configService:ConfigService,
        private readonly logService:LogService,
    ){}

    async setFileInfo(file,params){
        const _params = _.cloneDeep(params)
        _params.fileNm = file.originalname
        _params.fileType = file.mimetype
        _params.saveNm = file.filename
        _params.fileSize = file.size
        return await this.fileRepository.setFileInfo(_params)
    }
    async metachatFileUpload(file,params){
        const url = `${this.configService.get('api.url')}/api/v1/file/s3UploadFile`
        const formData = new FormData();
        formData.append('file', file.buffer, { filename: file.originalname });
        formData.append('path','chat')
        let response;
        const options = {
            url,
            method:'POST',
            headers:{"Content-Type": "multipart/form-data"},
            data:formData
        }
        try{
            response = await this.apiService.sendAxios(options)
            return response
        }catch(err){
            console.log(`err =>${err}`);
            return null
        }
    }

        
        

}
