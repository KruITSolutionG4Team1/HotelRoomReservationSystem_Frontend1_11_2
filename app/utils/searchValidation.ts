import type { RoomSearchCriteria } from "~/types/availability";

export type searchErrors = Partial<Record<keyof RoomSearchCriteria,string>>

export function validateRoomSearch(criteria:RoomSearchCriteria):searchErrors{
    const errors:searchErrors={}

    const today = new Date()
    today.setHours(0,0,0,0)

    if(!criteria.checkIn){
        errors.checkIn = 'Please select your check-in date.'
    }else{
        const checkin = new Date(`${criteria.checkIn}T00:00:00`)

        if(Number.isNaN(checkin.getTime())){
            errors.checkIn = 'Invalid check-in date.'
        }else if(checkin < today){
            errors.checkIn = 'Check-in date cannot be in the past.'
        }
    }
    if(!criteria.checkOut){
        errors.checkOut = 'Please select your check-out date.'
    }else{
        const checkOut = new Date(`${criteria.checkOut}T00:00:00`)

        if(Number.isNaN(checkOut.getTime())){
            errors.checkOut = 'Invalid check-out date.'
        }else if(criteria.checkIn && checkOut <= new Date(`${criteria.checkOut}T00:00:00)`)){
            errors.checkOut = 'Check-out must be after check-in.'    
        }
    }
        if (
        !Number.isInteger(criteria.adults) ||
        criteria.adults < 1
    ) {
        errors.adults = 'At least one adult is required.';
    }

    if (
        !Number.isInteger(criteria.children) ||
        criteria.children < 0
    ) {
        errors.children = 'Children cannot be negative.';
    }

    if (
        !Number.isInteger(criteria.rooms) ||
        criteria.rooms < 1
    ) {
        errors.rooms = 'At least one room is required.';
    }

    return errors;
}   
