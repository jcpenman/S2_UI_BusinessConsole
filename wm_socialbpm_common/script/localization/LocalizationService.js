// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

var LocalizationService = Classes.extend({
	
    initLocalizedResources:function () {
    	var _this=this.instance;
    	
    	var language=_this.$window.navigator.userLanguage || _this.$window.navigator.language;
    	
        // build the url to retrieve the localized resource file
        var url = '/socialBPM/script/i18n/resources-locale_' + language + '.js';
        
        _this.successCallback=(function (data) {
        	// store the returned array in the dictionary
        	_this.dictionary = new Object();
        	
        	for(var key in data){
        		if(data.hasOwnProperty(key)){
        			_this.dictionary[data[key].key]=data[key].value;
        		}
        	}
            // set the flag that the resource are loaded
            _this.resourceFileLoaded = true;
            _this.$rootScope.$broadcast('localizeResourcesUpdated');
        }).bind(this);
        
        // request the resource file
        _this.$http({ method:"GET", url:url, cache:false }).success(_this.successCallback).error(function () {
            // the request failed set the url to the default resource file
            var url = '/socialBPM/script/i18n/resources-locale_default.js';
            // request the default resource file
            _this.$http({ method:"GET", url:url, cache:false }).success(_this.successCallback);
        });
        
        

    },

    getLocalizedString:function (value) {
        // default the result to an empty string
        var result = '';
        // check to see if the resource file has been loaded
        if (!this.resourceFileLoaded) {
            // call the init method
            this.initLocalizedResources();
            // set the flag to keep from looping in init
            this.resourceFileLoaded = true;
            // return the empty string
            return result;
        }
        // amke sure the dictionary has valid data
        if ((this.dictionary !== []) && (this.dictionary.length > 0)) {
            // use the filter service to only return those entries which match the value
            // and only take the first result
            var entry = $filter('filter')(this.dictionary, {key:value})[0];
            // check to make sure we have a valid entry
            if ((entry !== null) && (entry != undefined)) {
                // set the result
                result = entry.value;
            }
        }
        // return the value to the call
        return result;
    },
    
    getDictionary: function(){
    	return this.dictionary;
    }
	
	
});





(function (){

	var LocalizationServiceProvider = Classes.extend({

		instance: new LocalizationService(),
		$get:['$http', '$rootScope', '$window', '$filter',function($http, $rootScope, $window, $filter){
			this.instance.$http=$http;
			this.instance.$rootScope=$rootScope;
			this.instance.$window=$window;
			this.instance.$filter=$filter;
			this.instance.instance=this.instance;
			this.instance.initLocalizedResources();
			
			return this.instance;
		}]
	});

	angular.module('SBPM.localization',[])
		.provider('LocalizationService',LocalizationServiceProvider);
}());
