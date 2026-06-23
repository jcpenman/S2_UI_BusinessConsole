
// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

var CustomizationService = Classes.extend({
	
	headerCss :new Object(),
	headerTabDefaultCss:new Object(),
	headerTabSelectedCss:new Object(),
	headerSplitterLeftCss:new Object(),
	headerSplitterRightCss:new Object(),
	
	gadgetPanel: Object(),
	
	updateGadgetPanel : function(propertyList){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","updateGadgetPanel"+"\t,Params: propertyList="+propertyList));
		for(var i in propertyList){
			if(propertyList.hasOwnProperty(i)){
				for(var key in propertyList[i]){
					var propertySet = new Object();
					if(propertyList[i].hasOwnProperty(key)){
						propertySet[key]=propertyList[i][key];
						this.gadgetPanel[i]=propertySet;
					}
				}
			}
		}
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","updateGadgetPanel"));
	},
	
	themes:new Object(),
	
	
	updateHeaderCss:function(propertyList){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","updateHeaderCss"+"\t,Params: propertyList="+propertyList));
		for(var i in propertyList){
			if(propertyList.hasOwnProperty(i)){
				this.headerCss[i]=propertyList[i];
			}
		}
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","updateHeaderCss"));
	},
	updateHeaderTabDefaultCss:function(propertyList){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","updateHeaderTabDefaultCss"+"\t,Params: propertyList="+propertyList));
		for(var i in propertyList){
			if(propertyList.hasOwnProperty(i)){
				this.headerTabDefaultCss[i]=propertyList[i];
			}
		}
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","updateHeaderTabDefaultCss"));
	},
	updateHeaderTabSelectedCss:function(propertyList){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","updateHeaderTabSelectedCss"+"\t,Params: propertyList="+propertyList));
		for(var i in propertyList){
			if(propertyList.hasOwnProperty(i)){
				this.headerTabSelectedCss[i]=propertyList[i];
			}
		}
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","updateHeaderTabSelectedCss"));
	},
	updateHeaderSplitterLeftCss:function(propertyList){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","updateHeaderSplitterLeftCss"+"\t,Params: propertyList="+propertyList));
		for(var i in propertyList){
			if(propertyList.hasOwnProperty(i)){
				this.headerSplitterLeftCss[i]=propertyList[i];
			}
		}
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","updateHeaderSplitterLeftCss"));
	},
	updateHeaderSplitterRightCss:function(propertyList){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","updateHeaderSplitterRightCss"+"\t,Params: propertyList="+propertyList));
		for(var i in propertyList){
			if(propertyList.hasOwnProperty(i)){
				this.headerSplitterRightCss[i]=propertyList[i];
			}
		}
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","updateHeaderSplitterRightCss"));
	},
	parseThemes : function(themeString){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","parseThemes"+"\t,Params: themeString="+themeString));
		for(var i=0;i<themeString.length;i++){
			var style = "{"+themeString[i]+"}"
			var json=jQuery.parseJSON(style);
			for(var key in json){
				if(json.hasOwnProperty(key)){
					this.themes[key]=json[key];
				}
			}
		}
		this.logger.debug("themes="+this.themes);
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","parseThemes"));
	},
	

	parseCSSStringToJSON : function(stringValue,source){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","parseCSSStringToJSON"+"\t,Params: stringValue="+stringValue+", source="+source));
		
		var startIndex = 0;
		var endIndex =0;
		var length = stringValue.length;
		var jsonString = {};
		while(stringValue.length >0  && startIndex !=-1 && endIndex !=-1){
			var endIndex = stringValue.indexOf("{");
			var key = stringValue.substring(startIndex,endIndex).trim();
			stringValue = stringValue.substring(endIndex+1,stringValue.length);

			endIndex = stringValue.indexOf("}");
			var value = stringValue.substring(startIndex,endIndex).trim();
			stringValue = stringValue.substring(endIndex+1,stringValue.length);
			
			if(source == "gadgetPanel"){
				if(key.contains(".dashboard .")){
					key = key.substring(key.indexOf(".dashboard .") +".dashboard .".length,key.length);
					this.gadgetPanel[key] = {};
					if(value.length>0){
						value = value.split(":");
						this.gadgetPanel[key][value[0]] = value[1];
					}
				}
			}
			
			if(source == "masthead" && value.length>0){
				if(key == ".navbar-default"){
					value = value.split(":");
					this.headerCss[value[0]] = value[1];
				}else if(key == ".t1-button"){
					value = value.split(":");
					this.headerTabDefaultCss[value[0]] = value[1];
				}else if(key == ".navbar-default .navbar-nav>.active>a, .navbar-default .navbar-nav>.active>a:hover, .navbar-default .navbar-nav>.active>a:focus"){
					value = value.split(";");
					for(var i=0;i<value.length;i++){
						var splittedValue = value[i].split(":");
						this.headerTabSelectedCss[splittedValue[0]] =splittedValue[1];
					}
				}
			}
		}
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","parseCSSStringToJSON"));
	},
	
	buildCssProperties:function(){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","buildCssProperties"));
		var cssString = ".navbar-default{ ";
		for(var key in this.headerCss){
			if(this.headerCss.hasOwnProperty(key)){
				cssString+=key+":"+this.headerCss[key];
			}
		}
		cssString+="}";
			
		//Header Tab Default	
		cssString+= ".t1-button{ ";
		for(var key in this.headerTabDefaultCss){
			if(this.headerTabDefaultCss.hasOwnProperty(key)){
				cssString+=key+":"+this.headerTabDefaultCss[key];
			}
		}
		cssString+="}";	
		//Header Tab Selected	
		cssString+= ".navbar-default .navbar-nav>.active>a, .navbar-default .navbar-nav>.active>a:hover, .navbar-default .navbar-nav>.active>a:focus{ ";
		for(var key in this.headerTabSelectedCss){
			if(this.headerTabSelectedCss.hasOwnProperty(key)){
				cssString+=key+":"+this.headerTabSelectedCss[key]+";";

			}
		}
		cssString+="}";	
		
		//Header Splitter
		cssString+= ".divider-vertical{ ";
		for(var key in this.headerSplitterLeftCss){
			if(this.headerSplitterLeftCss.hasOwnProperty(key)){
				cssString+=key+":"+this.headerSplitterLeftCss[key]+";";
			}
		}
		for(var key in this.headerSplitterRightCss){
			if(this.headerSplitterRightCss.hasOwnProperty(key)){
				cssString+=key+":"+this.headerSplitterRightCss[key]+";";
			}
		}
		cssString+="}";	
		
		//Gadget Specific Styles
		
		for(var styles in this.gadgetPanel){
			cssString+=".dashboard ."+styles+" {"
			if(this.gadgetPanel.hasOwnProperty(styles)){
				for(var key in this.gadgetPanel[styles]){
					if(this.gadgetPanel[styles].hasOwnProperty(key)){
						console.log("");
						cssString+=key+":"+this.gadgetPanel[styles][key]+";"
					}
				}
			}
			cssString+="}"
		}
		
		this.logger.info("return "+cssString);
		return cssString;	
	},
	
	loadHeaderStyleFromUserPreference : function(rootScope){
		var customizations = this.sharedService.getUserPreferenceByName("customizations");
		this.parseCSSStringToJSON(customizations,"masthead");
		
		
		var rgbaHeaderBg = this.headerCss["background-color"];
		if ( rgbaHeaderBg ) {
			var headerCss = new Array();
			headerCss["background-color"]=rgbaHeaderBg;
			this.updateHeaderCss(headerCss);
			jQuery(".navbar-default").removeAttr("style");
			if(rgbaHeaderBg!=""){
				jQuery(".navbar-default").css('background-color',rgbaHeaderBg);			
			}
		}
		
		var rgbaHeaderTabDefault = this.headerTabDefaultCss["background-color"];
		if (rgbaHeaderTabDefault) {
			var headerTabDefaultCss = new Array();
			headerTabDefaultCss["background-color"] = rgbaHeaderTabDefault;
			this.updateHeaderTabDefaultCss(headerTabDefaultCss);
			if(rgbaHeaderTabDefault!=""){
				jQuery(".t1-button").css('background-color',rgbaHeaderTabDefault);
			} else {
				rgbaHeaderTabDefault = jQuery(".t1-button").css('background-color');
			}			
		}
		
		var rgbaHeaderTabSelected = this.headerTabSelectedCss["background-color"];
		if (rgbaHeaderTabSelected ) {
			var headerTabSelectedCss = new Array();
			headerTabSelectedCss["background-color"] = rgbaHeaderTabSelected;
			this.updateHeaderTabSelectedCss(headerTabSelectedCss);
			if(rgbaHeaderTabSelected!=""){
				var customizedTabs = {};
				customizedTabs.isCustomized = true;
				customizedTabs.selectedColor = rgbaHeaderTabSelected;
				customizedTabs.defaultColor = rgbaHeaderTabDefault;
				rootScope.setCustomizedTabs(customizedTabs);
			}			
		}
	}
	
	
});
/**
 * Customization Service Provider 
 * 
 * */

(function (){

	var CustomizationServiceProvider = Classes.extend({

		instance: new CustomizationService(),
		/**
    	 * Initialize and configure CustomizationService
    	 * @return CustomizationService
     	*/ 
		$get:['SharedService','$log',function(sharedService,log){
			this.instance.logger = log.getInstance("CustomizationService:CORE",sharedService.getLogLevel());
			this.instance.sharedService = sharedService;
			return this.instance;
		}]
	});

	angular.module('SBPM.CustomizationService',[])
		.provider('CustomizationService',CustomizationServiceProvider);
}());