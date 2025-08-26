import { Attachment } from './attachment';
export declare class Event {
    id?: string;
    type?: string;
    subject?: string;
    description?: string;
    status?: string;
    equipment?: string;
    site?: string;
    latitude?: number;
    longitude?: number;
    createdAt?: Date;
    updatedAt?: Date;
    applicationSender?: string;
    userSender?: string;
    attachments?: Attachment[];
    properties?: any;
}
export declare class EventDTO {
    type?: string;
    subject?: string;
    equipment?: string;
    site?: string;
    latitude?: number;
    longitude?: number;
    properties?: any;
    description?: string;
}
