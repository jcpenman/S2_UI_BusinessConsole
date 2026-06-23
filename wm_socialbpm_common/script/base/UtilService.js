// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

var UtilService = Classes.extend({
	
	DATATYPE_CONSTANTS : {
			
		"ARRAY" 	: "ARRAY",
		"OBJECT" 	: "OBJECT",
		"NUMBER"	: "NUMBER",
		"BOOLEAN"	: "BOOLEAN",
		"UNDEFINED"	: "UNDEFINED",
		"STRING"	: "STRING",
		"FUNCTION"	: "FUNCTION",
		"NULL"		: "NULL"
		
	},
	
	isDefined : function(value){
		return !this.isUnDefined(value);
	},
	
	isUnDefined : function(value){
		if(value == undefined)
			return true;
		else
			return false;
	},
	
	isNull : function(value){
		if(this.isUnDefined(value)){
			return true;
		}else if(value == null || value == "null"){
			return true;
		}else{
			return false;
		}
	},
	
	isEmpty: function(value){
		if(!this.isNull(value) && value.toString().trim() != ""){
			return false;
		} else 
			return true;
	},
	
	isTrue : function(value){
		if(!this.isEmpty(value) && (value == true  || value == "true")){
			return true;
		}else{
			return false;
		}
	},
	
	isFalse : function(value){
		if(!this.isEmpty(value) && (value == false  || value == "false")){
			return true;
		}else{
			return false;
		}
	},
	
	getType : function(value){
		if(this.isDefined(value)){
			if(value.constructor == Array){
				return this.DATATYPE_CONSTANTS.ARRAY;
			}else if(value.constructor == Number){
				return this.DATATYPE_CONSTANTS.NUMBER;
			}else if(value.constructor == Boolean){
				return this.DATATYPE_CONSTANTS.BOOLEAN;
			}else if(value.constructor == String){
				return this.DATATYPE_CONSTANTS.STRING;
			}else if(value.constructor == Object){
				return this.DATATYPE_CONSTANTS.OBJECT;
			}else if(value.constructor == Function){
				return this.DATATYPE_CONSTANTS.FUNCTION;
			}
		}else if(value == null){
			return this.DATATYPE_CONSTANTS.NULL;
		}else {
			return this.DATATYPE_CONSTANTS.UNDEFINED;
		}
	},
	
	validateFileSize : function(attachments) {	
		var filesOutOfSize = new Array(); // Store names of files > 20MB
		for (var i = 0; i < attachments.length; i++) {
			var fileSizeInMB = (attachments[i].file.size) / (1024 * 1024);
			if (fileSizeInMB > 20) {
				filesOutOfSize.push(attachments[i].file.name);
			}
		}
		
		var payload = {'isFilesValid' : false,message:""};
		
		if (filesOutOfSize.length > 0) {
			payload.isFilesValid = false;
			payload.message = this.getAlertMessage(filesOutOfSize);
		}else{
			payload.isFilesValid = true;
		}
		
		return payload;
	},
	
	getAlertMessage : function(dataArray) { 
		var alertMessage = "";
		for (i = 0; i < dataArray.length; i++) {
			var name = dataArray[i];
			alertMessage += name;
			if (i < dataArray.length - 1) {
				alertMessage += ", ";
			}
		}
		return MessageConstants.ATTACHMENT_FILE_BIG_ERROR_MESSAGE.replace("{0}",alertMessage);
	},
	
	makeReadOnly : function(sourceObject,propertyName,values){
		if(this.isDefined(sourceObject) && this.isDefined(propertyName)){
			Object.defineProperty(sourceObject,propertyName,{value : values,writable:false});
			Object.freeze(sourceObject.propertyName);
			return sourceObject;
		}else{
			console.log("Invalid Object/Property"); // For developer purpose.
		}
	},
	
	convertObjectToArray : function(value){
		if(this.isNull(value)){
			return value;
		}else if(this.getType(value) == this.DATATYPE_CONSTANTS.OBJECT){
			var temp = [];
			temp.push(value);
			return temp;
		}else{
			return value;
		}
	},
	

	trim : function(value){
		if(this.isDefined(value) && value.toString() != "undefined"){
			return value.toString().trim();
		}else{
			return "";
		}
	},
	
	generateUUID : function(){ //rfc4122 version 4 compliant 
		var d = new Date().getTime();
	    var uuid = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
	        var r = (d + Math.random()*16)%16 | 0;
	        d = Math.floor(d/16);
	        return (c=='x' ? r : (r&0x3|0x8)).toString(16);
	    });
	    return uuid;
	},
	
	initCap : function(text,delimiter){
		if(this.isDefined(text) && this.getType(text) == this.DATATYPE_CONSTANTS.STRING){
			var splittedString = [];
			if(this.isDefined(delimiter)){
				splittedString = text.split(delimiter);
			}else{
				splittedString.push(text);
			}
			
			for(var i=0;i<splittedString.length;i++){
				var tempText = splittedString[i].trim(); 
				splittedString[i] = tempText.length > 1 ? (tempText.charAt(0).toUpperCase() + tempText.substr(1)) : tempText;
			}
			return splittedString.toString();
			
		}else{
			return text;
		}
	},
	
	smartTrunc : function truncate(text,maxLength,position) {
	    if (text.length > maxLength && text.length >5) {
	    	var startText="";
	    	var endText = "";
	    	if(position == SMART_TRUN_CONSTANTS.END){
	    		startText = text.substring(0,  Math.ceil((maxLength)*80/100));
	    		endText = text.substring(text.length - Math.ceil((maxLength)*10/100), text.length);
	    	}else{
	    		startText = text.substring(0,  Math.ceil((maxLength-3)/2));
	    		endText = text.substring(text.length - Math.floor((maxLength-3)/2), text.length);
	    	}
	        return startText + '...' + endText;
	    }else if(maxLength <=3){
	    	return "...";
	    }
	    return text;
	},
	
	getKeys : function(obj){
		if(this.isNull(obj)){
			return [];
		}else if(this.getType(obj) == this.DATATYPE_CONSTANTS.OBJECT){
			return Object.keys(obj);
		}
	},
	
});


/**
 * Util Service Provider
 * 
 */

(function() {

	var UtilServiceProvider = Classes.extend({

		instance : new UtilService(),
		
		/**
    	 * Initialize and configure Util Service
    	 * @return UtilService
     	*/ 
		$get : [function() {
			return this.instance;
		} ]
	});

	angular.module('BC.UtilService', []).provider('UtilService',
			UtilServiceProvider);
}());
