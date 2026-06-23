// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

// TODO : Have to be part of BC Service. For time being holding here
var isEmptyObject = function(obj){
	if(obj == JS.EMPTY || obj.constructor != Object){
		return true;
	}else if(Object.keys(obj).length <=0){
		return true;
	}else{
		return false;
	}
}

var isValidArray = function(arr){
	if(arr == JS.EMPTY || arr == JS.NULL || arr.constructor != Array){
		return false;
	}else{
		return true;
	}
}

var isEmptyValue = function(value){
	if (value == JS.EMPTY || value == JS.EMPTY_STRING || value == JS.NULL
			|| value == JS.NULL_STRING
			|| (value.constructor == String && value.trim().length <= 0)) {
		return true;
	}else{
		return false;
	}
}

var deleteKey = function(obj,key){
	if(obj && obj.constructor == Object){
		return delete obj[key];
	}else {
		return false;
	}
}

var sortArray = function(elements,key){
	if(!isValidArray(elements)){
		return elements; // return the element if it's not an array
	}else{ // do the sorting based on a key value
		elements.sort(function(a,b){
			if(a[key] != undefined && b[key] !=undefined){
				if(a[key].toLowerCase() < b[key].toLowerCase()){
					return -1;
				}else if(a[key].toLowerCase() > b[key].toLowerCase()){
					return 1;
				}else{
					return 0;
				}
			}
		});
		return elements;
	}
}
