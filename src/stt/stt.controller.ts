import { Body, Controller, Get, Post } from '@nestjs/common';
import { SttService } from './stt.service';

@Controller('/stt')
export class SttController {
    constructor(
        private readonly sttService :SttService
    ){}

    @Get('/sttPath')
    async sttpath(){
        return this.sttService.getSttPath()
    }

}
