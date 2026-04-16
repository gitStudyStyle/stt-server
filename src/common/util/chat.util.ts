import { Injectable } from "@nestjs/common";
import { v4 as uuidv4} from 'uuid'

@Injectable()
export class ChatutilService{
    async getWorktimeCheck(siteInfo,holidayList){
        const today = new Date().toISOString().substring(0,10).replace(/-/g,'')
        const filter = holidayList.filter((d)=>{d['date']==today})
        let todayType = 'weekday'
        if(filter && filter.length > 0){
            todayType = 'holiday'
        }else{
            const day = new Date().getDay()
            if(day == 0){
                todayType = 'sunday'
            }else if(day == 6){
                todayType = 'saturday'
            }
        }
        const nowTime = new Date().getHours() * 100 + new Date().getMinutes()
        let playFlag = false
        let lunchFlag = false

        if(todayType == 'holiday' && siteInfo.useholiday == 'Y' && siteInfo.holdaystart <= nowTime && nowTime < siteInfo.holidayend){
            playFlag = true
        }else if(todayType == 'sunday' && siteInfo.usesunday == 'Y' && siteInfo.sundaystart <= nowTime && nowTime < siteInfo.sundayend){
            playFlag = true
        }else if (todayType == 'saturday' && siteInfo.usesaturday == 'Y' && siteInfo.saturdaystart <= nowTime && nowTime < siteInfo.saturdayend){
            playFlag = true
        }else if(todayType == 'weekday' && siteInfo.useweekday == 'Y' && siteInfo.weekdaystart <= nowTime && nowTime < siteInfo.weekdayend){
            playFlag = true
        }

        if(playFlag){
            if(siteInfo.uselunchtime == 'Y' && siteInfo.lunchtimstart <= nowTime && siteInfo.lunchtimeend){
                lunchFlag = true
              }
        }
        return (playFlag && !lunchFlag) ? true : false
    }
     

    async mentReplace(ment,variable,mentInfo){
        let replaceMent = ment||''
        const varList = variable.split(',')
        for(const varInfo of varList ){
            const targetText = `{{${varInfo}}}`
            const replaceText = mentInfo[varInfo]
            replaceMent = replaceMent.replace(targetText,replaceText)
        }
        return replaceMent
    }
    

    



    async checkTiem(type,start,end){
        let flag = false
        let st = parseInt(start)
        let ed = parseInt(end)
        const now = new Date()
        const hhmm:any = now.getHours()*100 + now.getMinutes()
        if(type == 'offTime'){
            const hm = parseInt(hhmm)
            const tFlag = (st < ed) ? true:false
            if(tFlag){
                if(start < hm && hm <end){
                    flag = true
                }
            }else{
                if((st<=hm && hm <2400)||(0<= hm && hm <ed)){
                    flag = true
                }
            }
        }else if( type =='lunch'){
            if(st < hhmm && hhmm < ed){
                flag = true
            }
        }
        return flag
    }

    async checkWordBlock(content,blockList){
        let message = []
        let init = true
        console.log(`blockList=>${JSON.stringify(blockList)}`);
        
        for(const blockInfo of blockList){
            const word = blockInfo['word']
            if(content.indexOf(word) != -1){
                // message += (init) ? `${word}` : `,${word}`
                message.push(word)
                init = false
            }
        }
        // message +=']'
        return {flag:init,message} 
    } 

    async setDateFormat(type,fmt,date?){
        let conversion:any
        if(type == 'string'){
            const newDate = (!date) ? new Date() : date
            const regExpNum = /[^0-9]/g
            const regDashYYmmddHHmmss= /^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})$/
            const regYyyyMMdd =/^(\d{4})(\d{2})(\d{2})$/
            if(fmt == 'yyyyMMddHHmmss'){
                conversion = new Date(newDate.getTime() - (newDate.getTimezoneOffset()*60000)).toISOString()
                conversion = conversion.replace(regExpNum,'').substring(0,14)
            }else if(fmt =='yyyy-MM-dd HH:mm:ss'){
                conversion = new Date(newDate.getTime() - (newDate.getTimezoneOffset()*60000)).toISOString()
                conversion = conversion.replace(regExpNum,'').substring(0,14)
                conversion = conversion.replace(regDashYYmmddHHmmss,'$1-$2-$3 $4:$5:$6')
            }else if(fmt == 'yyyyMMdd'){
                 conversion = newDate.toLocaleString('ko-KR', { year: 'numeric', month: '2-digit', day: '2-digit' }).replace(/[-.]/g, '');
                 conversion = conversion.replace(/\s/g,'')
            }
        }else if(type =='date'){
            if(fmt == 'yyyyMMddHHmmss'){
                //console.log(`date ==>${date}`);
                const pattern = '$1-$2-$3 $4:$5:$6'
                const regExp = /^(\d{4})(\d\d)(\d\d)(\d\d)(\d\d)(\d\d)$/
                conversion = new Date(date.replace(regExp,pattern))
            }
        }
        return conversion
    }




    async createRoomId(){
        const uuid = uuidv4().replace(/-/g,'')
        const uuidStr = uuid.substr(0,1)
        const uuidNumeric = parseInt(uuidStr,16)
        const _uuid = (uuidNumeric.toString().length > 1) ? parseInt(uuidNumeric.toString().substring(1,2)): uuidNumeric
        return (Date.now() * 100) + _uuid
    }

    async isExpired(expired){
        let flag = false
        const expiredTime = parseFloat(expired) * 1000
        const now = new Date().getTime() 
        const nowFloat = parseFloat(now.toFixed(3))
        flag = (nowFloat >= expiredTime)  ? true:false
        return flag
    }

    

    

}