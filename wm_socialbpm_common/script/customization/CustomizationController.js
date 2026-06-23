
// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

var CustomizationController = BaseController.extend({
	
	restClient : null,
	eventBus:null,

	/**
	 * Initialize Customization  Controller
	 * 
	 * @param $scope: current controller scope
	 * @param RestServiceProvider: provider for all REST based invocations
	 * @param EventBus: GlobalEventBus
	 */
	init : function(scope, RestServiceProvider,EventBus,CustomizationService,log,permissionService, TaskService, TLMService,SharedService,PartialsLoaderService, WindowsService) {
		this._super(scope,EventBus,RestServiceProvider);
		scope.restClient = RestServiceProvider;
		scope.eventBus=EventBus;
		scope.customizationService = CustomizationService;
		scope.permissionService = permissionService;
		scope.taskService = TaskService;
		scope.tlmService = TLMService;
		scope.sharedService = SharedService;
		scope.partialsLoaderService = PartialsLoaderService;
		scope.logger= log.getInstance(scope.instance,scope.sharedService.getLogLevel());
		scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}",LOGGER_CONSTANTS.METHOD_INIT));
		scope.canCustomizeBusinessConsole =false;
		scope.locale = WindowsService.lang?WindowsService.lang:"default";
		scope.allLocales = WindowsService.LOCALES;
		var userPreferenceThemes = scope.sharedService.getUserPreferenceByName("themes");
		if( userPreferenceThemes && userPreferenceThemes !=null){
			scope.customizationService.parseThemes(userPreferenceThemes);
		}
		var _this = scope;
		scope.saveHeaderTitle = function(){
			_this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "saveHeaderTitle"));
			// double -check 
			if(scope.customHeaderTitle.length <=50){
				scope.userPreferences["customHeaderTitle"]=scope.getUpdatedCustomPreference(scope.userPreferences["customHeaderTitle"], scope.customHeaderTitle);
			}
			
			if(scope.customTDSummaryTitle &&scope.customTDSummaryTitle.length >0 && scope.customTDSummaryTitle.length <=50){
				scope.userPreferences["customTDSummaryTitle"] =scope.getUpdatedCustomPreference(scope.userPreferences["customTDSummaryTitle"], scope.customTDSummaryTitle);
			}
			
			if(scope.customTDBusinessDataTitle && scope.customTDBusinessDataTitle.length >0 && scope.customTDBusinessDataTitle.length <=50){
				scope.userPreferences["customTDBusinessDataTitle"] = scope.getUpdatedCustomPreference(scope.userPreferences["customTDBusinessDataTitle"], scope.customTDBusinessDataTitle);
			}
			
			if(scope.customPDSummaryTitle && scope.customPDSummaryTitle.length>0 && scope.customPDSummaryTitle.length <=50){
				scope.userPreferences["customPDSummaryTitle"] = scope.getUpdatedCustomPreference(scope.userPreferences["customPDSummaryTitle"], scope.customPDSummaryTitle);
			}
			
			if(scope.customPDDiagramTitle && scope.customPDDiagramTitle.length>0 && scope.customPDDiagramTitle.length <=50){
				scope.userPreferences["customPDDiagramTitle"] = scope.getUpdatedCustomPreference(scope.userPreferences["customPDDiagramTitle"], scope.customPDDiagramTitle);
			}
			if(scope.customCDSummaryTitle && scope.customCDSummaryTitle.length>0 && scope.customCDSummaryTitle.length<=50){
				scope.userPreferences["customCDSummaryTitle"] = scope.getUpdatedCustomPreference(scope.userPreferences["customCDSummaryTitle"], scope.customCDSummaryTitle);
			}
			if(scope.customCDBusinessDataTitle && scope.customCDBusinessDataTitle.length >0 && scope.customCDBusinessDataTitle.length<=50){
				scope.userPreferences["customCDBusinessDataTitle"] = scope.getUpdatedCustomPreference(scope.userPreferences["customCDBusinessDataTitle"], scope.customCDBusinessDataTitle);
			}
			if(scope.customQLTasksTitle && scope.customQLTasksTitle.length >0 && scope.customQLTasksTitle.length <=50){
				scope.userPreferences["customQLTasksTitle"] = scope.getUpdatedCustomPreference(scope.userPreferences["customQLTasksTitle"], scope.customQLTasksTitle);
			}
			if(scope.customQLTasksTitle && scope.customQLTasksTitle.length >0 && scope.customQLTasksTitle.length <=50){
				scope.userPreferences["customQLCaseTitle"] = scope.getUpdatedCustomPreference(scope.userPreferences["customQLCaseTitle"], scope.customQLCaseTitle);
			}
			if(scope.customQLCallableProcessTitle && scope.customQLCallableProcessTitle.length >0 && scope.customQLCallableProcessTitle.length <=50){
				scope.userPreferences["customQLCallableProcessTitle"] = scope.getUpdatedCustomPreference(scope.userPreferences["customQLCallableProcessTitle"], scope.customQLCallableProcessTitle);
			}
			if(scope.customCaseQLTasksTitle && scope.customCaseQLTasksTitle.length >0 && scope.customCaseQLTasksTitle.length <=50){
				scope.userPreferences["customCaseQLTasksTitle"] = {
						"value":scope.getUpdatedCustomPreference(scope.userPreferences["customCaseQLTasksTitle"], scope.customCaseQLTasksTitle),
						"preferenceType":"caseSbpUserPreferences"
				};
			}
			if(scope.customCaseQLProcessTitle && scope.customCaseQLProcessTitle.length >0 && scope.customCaseQLProcessTitle.length <=50){
				scope.userPreferences["customCaseQLProcessTitle"] = {
						"value":scope.getUpdatedCustomPreference(scope.userPreferences["customCaseQLProcessTitle"], scope.customCaseQLProcessTitle),
						"preferenceType":"caseSbpUserPreferences"
				};
			}
			if(scope.customDashboardsTitle && scope.customDashboardsTitle.length >0 && scope.customDashboardsTitle.length <=50){
				scope.userPreferences["customDashboardsTitle"] = {
						"value":scope.getUpdatedCustomPreference(scope.userPreferences["customDashboardsTitle"], scope.customDashboardsTitle),
						"preferenceType":"dashboardSbpUserPreferences"
				};
			}
			//updating custom preferences cache on update
			var successCallback = function(){
				//resetting custom preferences so that it takes the latest value from user preferences
				scope.sharedService.resetCustomUserPreferences();
				scope.eventBus.fireEvent(EventConstants.CUSTOM_USERPREFERENCES_UPDATED);
			};
			scope.updatePreferences(successCallback);
			_this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}", "saveHeaderTitle"));
		};
		scope.updateHeaderBackgroundColor = function(color){
			_this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "updateHeaderBackgroundColor"));
			var headerCss = new Array();
			headerCss["background-color"]=color;
			scope.customizationService.updateHeaderCss(headerCss);
			_this.logger.debug("headerCss="+headerCss);
			_this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}", "updateHeaderBackgroundColor"));
		};
		scope.updateHeaderTabDefaultColor= function(color){
			_this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "updateHeaderTabDefaultColor"));
			var headerCss = new Array();
			headerCss["background-color"]=color;
			_this.logger.debug("headerCss="+headerCss);
			scope.customizationService.updateHeaderTabDefaultCss(headerCss);
			_this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}", "updateHeaderTabDefaultColor"));
		};
		scope.updateHeaderTabSelectedColor= function(color){
			_this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "updateHeaderTabSelectedColor"));
			var headerCss = new Array();
			headerCss["background-color"]=color;
			headerCss["border-bottom-color"]=color;
			_this.logger.debug("headerCss="+headerCss);
			scope.customizationService.updateHeaderTabSelectedCss(headerCss);
			_this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}", "updateHeaderTabSelectedColor"));
		};
		scope.updateHeaderSplitterLeft= function(color){
			_this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "updateHeaderSplitterLeft"));
			var headerCss = new Array();
			headerCss["border-left-color"]=color;
			_this.logger.debug("headerCss="+headerCss);
			scope.customizationService.updateHeaderSplitterLeftCss(headerCss);
			_this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}", "updateHeaderSplitterLeft"));
		};
		scope.updateHeaderSplitterRight= function(color){
			_this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "updateHeaderSplitterRight"));
			var headerCss = new Array();
			headerCss["border-right-color"]=color;
			_this.logger.debug("headerCss="+headerCss);
			scope.customizationService.updateHeaderSplitterRightCss(headerCss);
			_this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}", "updateHeaderSplitterRight"));
		};
		scope.saveCustomizations=function(){
			_this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "saveCustomizations"));
			if(getColorPickerValueInRgba(jQuery("#bc_cp_header_bg"))!=""){
				scope.updateHeaderBackgroundColor(getColorPickerValueInRgba(jQuery("#bc_cp_header_bg")));
			}
			if(getColorPickerValueInRgba(jQuery("#bc_cp_header_tab_default"))!=""){
				scope.updateHeaderTabDefaultColor(getColorPickerValueInRgba(jQuery("#bc_cp_header_tab_default")));
			}
			if(getColorPickerValueInRgba(jQuery("#bc_cp_header_tab_selected"))!=""){
				scope.updateHeaderTabSelectedColor(getColorPickerValueInRgba(jQuery("#bc_cp_header_tab_selected")));
			}
			/*if(getColorPickerValueInRgba(jQuery("#bc_cp_header_tab_sep_left"))!=""){
				scope.updateHeaderSplitterLeft(getColorPickerValueInRgba(jQuery("#bc_cp_header_tab_sep_left")));
			}
			if(getColorPickerValueInRgba(jQuery("#bc_cp_header_tab_sep_right"))!=""){
				scope.updateHeaderSplitterRight(getColorPickerValueInRgba(jQuery("#bc_cp_header_tab_sep_right")));
			}*/
			
			scope.userPreferences["customizations"]= scope.customizationService.buildCssProperties();
			scope.updatePreferences();
			//window.location.reload();
			scope.previewHeaderStyle();
			_this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}", "saveCustomizations"));
		};
		scope.resetToDefaultHeaderStyle=function(){
			_this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "resetToDefaultHeaderStyle"));
			scope.partialsLoaderService.launchConfirmDialog(MessageConstants.RESET_STYLE_CONFIRM_MESSAGE,function(){
				scope.customizationService.headerCss = {};
				scope.customizationService.headerTabDefaultCss ={};
				scope.customizationService.headerTabSelectedCss ={};
				scope.customizationService.headerSplitterLeftCss ={};
				scope.customizationService.headerSplitterRightCss ={};
				
				scope.userPreferences["customizations"]= scope.customizationService.buildCssProperties();
				scope.updatePreferences();
				window.location.reload();
			});
			_this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}", "resetToDefaultHeaderStyle"));
		};
		
		scope.resetToDefaultGadgetStyle = function(){
			_this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "resetToDefaultGadgetStyle"));
			scope.launchConfirmDialog(MessageConstants.RESET_STYLE_CONFIRM_MESSAGE,function(){
				scope.customizationService.gadgetPanel ={};
				scope.userPreferences["customizations"]= scope.customizationService.buildCssProperties();
				scope.updatePreferences();
				window.location.reload();
			}); 
			_this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}", "resetToDefaultGadgetStyle"));
		};
		
		/**
		 * Reset custom fields for selected language
		 */
		scope.resetToDefaultHeaderTitle=function(){
			_this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "resetToDefaultHeaderTitle"));
			if(scope.locale == "default"){
				scope.userPreferences["customHeaderTitle"] = scope.getUpdatedCustomPreference(scope.userPreferences["customHeaderTitle"], HeaderConstants.MASTHEAD_TITLE, scope.locale);
				scope.userPreferences["customTDSummaryTitle"] = scope.getUpdatedCustomPreference(scope.userPreferences["customTDSummaryTitle"], HeaderConstants.TASK_DETAILS_SUMMARY, scope.locale);
				scope.userPreferences["customTDBusinessDataTitle"] = scope.getUpdatedCustomPreference(scope.userPreferences["customTDBusinessDataTitle"], HeaderConstants.TASK_DETAILS_BUSINESS_DATA, scope.locale);

				scope.userPreferences["customPDSummaryTitle"] = scope.getUpdatedCustomPreference(scope.userPreferences["customPDSummaryTitle"], HeaderConstants.PROCESS_DETAILS_SUMMARY, scope.locale);
				scope.userPreferences["customPDDiagramTitle"] = scope.getUpdatedCustomPreference(scope.userPreferences["customPDDiagramTitle"], HeaderConstants.PROCESS_DETAILS_DIAGRAM, scope.locale);

				scope.userPreferences["customCDSummaryTitle"] = scope.getUpdatedCustomPreference(scope.userPreferences["customCDSummaryTitle"], HeaderConstants.CASE_DETAILS_SUMMARY, scope.locale);
				scope.userPreferences["customCDBusinessDataTitle"] = scope.getUpdatedCustomPreference(scope.userPreferences["customCDBusinessDataTitle"], HeaderConstants.CASE_DETAILS_BUSINESS_DATA, scope.locale);

				scope.userPreferences["customQLTasksTitle"] = scope.getUpdatedCustomPreference(scope.userPreferences["customQLTasksTitle"], HeaderConstants.PROCESS_DETAILS_QL_TASKS, scope.locale);
				scope.userPreferences["customQLCaseTitle"] = scope.getUpdatedCustomPreference(scope.userPreferences["customQLCaseTitle"], HeaderConstants.PROCESS_DETAILS_QL_CASE, scope.locale);
				scope.userPreferences["customQLCallableProcessTitle"] = scope.getUpdatedCustomPreference(scope.userPreferences["customQLCallableProcessTitle"], HeaderConstants.PROCESS_DETAILS_QL_CALLABLE_PROCESS, scope.locale);

				scope.userPreferences["customCaseQLTasksTitle"] = {
						"value":scope.getUpdatedCustomPreference(scope.userPreferences["customCaseQLTasksTitle"], HeaderConstants.CASE_DETAILS_QL_TASKS, scope.locale),
						"preferenceType":"caseSbpUserPreferences"
				};
				scope.userPreferences["customCaseQLProcessTitle"] = {
						"value":scope.getUpdatedCustomPreference(scope.userPreferences["customCaseQLProcessTitle"], HeaderConstants.CASE_DETAILS_QL_PROCESS, scope.locale),
						"preferenceType":"caseSbpUserPreferences"
				};
				scope.userPreferences["customDashboardsTitle"] = {
						"value":scope.getUpdatedCustomPreference(scope.userPreferences["customDashboardsTitle"], HeaderConstants.DASHBOARD_TITLE, scope.locale),
						"preferenceType":"dashboardSbpUserPreferences"
				};
			} else {
				scope.userPreferences["customHeaderTitle"]= scope.getDeletedCustomPreference(scope.userPreferences["customHeaderTitle"], scope.locale);
				scope.userPreferences["customTDSummaryTitle"] = scope.getDeletedCustomPreference(scope.userPreferences["customTDSummaryTitle"], scope.locale);
				scope.userPreferences["customTDBusinessDataTitle"] = scope.getDeletedCustomPreference(scope.userPreferences["customTDBusinessDataTitle"], scope.locale);
				
				scope.userPreferences["customPDSummaryTitle"] = scope.getDeletedCustomPreference(scope.userPreferences["customPDSummaryTitle"], scope.locale);
				scope.userPreferences["customPDDiagramTitle"] = scope.getDeletedCustomPreference(scope.userPreferences["customPDDiagramTitle"], scope.locale);
				
				scope.userPreferences["customCDSummaryTitle"] = scope.getDeletedCustomPreference(scope.userPreferences["customCDSummaryTitle"], scope.locale);
				scope.userPreferences["customCDBusinessDataTitle"] = scope.getDeletedCustomPreference(scope.userPreferences["customCDBusinessDataTitle"], scope.locale);
				
				scope.userPreferences["customQLTasksTitle"] = scope.getDeletedCustomPreference(scope.userPreferences["customQLTasksTitle"], scope.locale);
				scope.userPreferences["customQLCaseTitle"] = scope.getDeletedCustomPreference(scope.userPreferences["customQLCaseTitle"], scope.locale);
				scope.userPreferences["customQLCallableProcessTitle"] = scope.getDeletedCustomPreference(scope.userPreferences["customQLCallableProcessTitle"], scope.locale);
				
				scope.userPreferences["customCaseQLTasksTitle"] = {
						"value":scope.getDeletedCustomPreference(scope.userPreferences["customCaseQLTasksTitle"], scope.locale),
						"preferenceType":"caseSbpUserPreferences"
				};
				
				scope.userPreferences["customCaseQLProcessTitle"] = {
						"value":scope.getDeletedCustomPreference(scope.userPreferences["customCaseQLProcessTitle"], scope.locale),
						"preferenceType":"caseSbpUserPreferences"
				};
				
				scope.userPreferences["customDashboardsTitle"] = {
						"value":scope.getDeletedCustomPreference(scope.userPreferences["customDashboardsTitle"], scope.locale),
						"preferenceType":"dashboardSbpUserPreferences"
				};
			}
			
			scope.updatePreferences();
			window.location.reload();
			_this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}", "resetToDefaultHeaderTitle"));
		};
		
		/**
		 * Rest Custom fields for all languages
		 */
		scope.resetToDefaultHeaderTitleAll=function(){
			_this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "resetToDefaultHeaderTitleAll"));
			var dialogMessage = MessageConstants.RESET_ALL_CUSTOMIZATIONS;
			scope.partialsLoaderService.launchConfirmDialog(dialogMessage,function(){
				scope.userPreferences["customHeaderTitle"]= JSON.stringify({"default":HeaderConstants.MASTHEAD_TITLE?HeaderConstants.MASTHEAD_TITLE:""});
				scope.userPreferences["customTDSummaryTitle"] = JSON.stringify({"default":HeaderConstants.TASK_DETAILS_SUMMARY});
				scope.userPreferences["customTDBusinessDataTitle"] = JSON.stringify({"default":HeaderConstants.TASK_DETAILS_BUSINESS_DATA});
				
				scope.userPreferences["customPDSummaryTitle"] = JSON.stringify({"default":HeaderConstants.PROCESS_DETAILS_SUMMARY});
				scope.userPreferences["customPDDiagramTitle"] = JSON.stringify({"default":HeaderConstants.PROCESS_DETAILS_DIAGRAM});
				
				scope.userPreferences["customCDSummaryTitle"] = JSON.stringify({"default":HeaderConstants.CASE_DETAILS_SUMMARY});
				scope.userPreferences["customCDBusinessDataTitle"] = JSON.stringify({"default":HeaderConstants.CASE_DETAILS_BUSINESS_DATA});
				
				scope.userPreferences["customQLTasksTitle"] = JSON.stringify({"default":HeaderConstants.PROCESS_DETAILS_QL_TASKS});
				scope.userPreferences["customQLCaseTitle"] = JSON.stringify({"default":HeaderConstants.PROCESS_DETAILS_QL_CASE});
				scope.userPreferences["customQLCallableProcessTitle"] = JSON.stringify({"default":HeaderConstants.PROCESS_DETAILS_QL_CALLABLE_PROCESS});
				
				scope.userPreferences["customCaseQLTasksTitle"] = {
						"value":JSON.stringify({"default":HeaderConstants.CASE_DETAILS_QL_TASKS}),
						"preferenceType":"caseSbpUserPreferences"
					};
				scope.userPreferences["customCaseQLProcessTitle"] = {
						"value":JSON.stringify({"default":HeaderConstants.CASE_DETAILS_QL_PROCESS}),
						"preferenceType":"caseSbpUserPreferences"
					};

				scope.userPreferences["customDashboardsTitle"] = {
						"value":JSON.stringify({"default":HeaderConstants.DASHBOARD_TITLE}),
						"preferenceType":"dashboardSbpUserPreferences"
					};
				
				scope.updatePreferences();
				window.location.reload();
			});
			_this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}", "resetToDefaultHeaderTitleAll"));
		};
		
		scope.resetToDefaultTheme=function(){
			_this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "resetToDefaultTheme"));
			scope.applySelectedTheme(THEME_CONSTANTS.DEFAULT_THEME_NAME,true);
			_this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}", "resetToDefaultTheme"));
		};
		
		/**
		 * Update and return custom preference
		 * @param preferenceName
		 * @param preferenceValue
		 * @param locale - optional
		 */
		scope.getUpdatedCustomPreference = function(preferenceName, preferenceValue, locale){
			_this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "getUpdatedCustomPreference"));
			var preferences = preferenceName?JSON.parse(preferenceName):"";
			if(!locale){
				var locale = scope.locale?scope.locale:"default";
			}
			if(preferences){
				preferences[locale] = preferenceValue;
				return JSON.stringify(preferences);
			}
			_this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}", "getUpdatedCustomPreference"));
			return preferenceValue;
		};
		
		/**
		 * Deletes a custom preference
		 */
		scope.getDeletedCustomPreference = function(preferenceName, locale){
			_this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "getDeletedCustomPreference"));
			var preferences = JSON.parse(preferenceName);
			if(preferences.hasOwnProperty(locale)){
				delete preferences[locale];
			}
			_this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}", "getDeletedCustomPreference"));
			return JSON.stringify(preferences);
		};
		
		/**
		 * Initialize default values for custom fields
		 */
		scope.initDefaultPreferenceForTitle = function(){
			_this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "resetToDefaultTheme"));
			// ng-model local variable
			scope.customHeaderTitle = scope.sharedService.getParsedCustomUserPreference(scope.userPreferences["customHeaderTitle"]); 
			scope.customTDSummaryTitle = scope.sharedService.getParsedCustomUserPreference(scope.userPreferences["customTDSummaryTitle"]);
			scope.customTDBusinessDataTitle = scope.sharedService.getParsedCustomUserPreference(scope.userPreferences["customTDBusinessDataTitle"]);
			
			scope.customPDSummaryTitle = scope.sharedService.getParsedCustomUserPreference(scope.userPreferences["customPDSummaryTitle"]);
			scope.customPDDiagramTitle= scope.sharedService.getParsedCustomUserPreference(scope.userPreferences["customPDDiagramTitle"]);
			
			scope.customCDSummaryTitle= scope.sharedService.getParsedCustomUserPreference(scope.userPreferences["customCDSummaryTitle"]);
			scope.customCDBusinessDataTitle= scope.sharedService.getParsedCustomUserPreference(scope.userPreferences["customCDBusinessDataTitle"]);
			
			scope.customQLTasksTitle = scope.sharedService.getParsedCustomUserPreference(scope.userPreferences["customQLTasksTitle"]);
			scope.customQLCaseTitle = scope.sharedService.getParsedCustomUserPreference(scope.userPreferences["customQLCaseTitle"]);
			scope.customQLCallableProcessTitle = scope.sharedService.getParsedCustomUserPreference(scope.userPreferences["customQLCallableProcessTitle"]);
			
			scope.customCaseQLTasksTitle = scope.sharedService.getParsedCustomUserPreference(scope.userPreferences["customCaseQLTasksTitle"]);
			scope.customCaseQLProcessTitle = scope.sharedService.getParsedCustomUserPreference(scope.userPreferences["customCaseQLProcessTitle"]);
			
			scope.customDashboardsTitle = scope.sharedService.getParsedCustomUserPreference(scope.userPreferences["customDashboardsTitle"]);
			_this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}", "resetToDefaultTheme"));
		};
		
		if(scope.userPreferences){
			scope.initDefaultPreferenceForTitle();
		}
		
		scope.previewSelectedGadgetStyle = function(){
			_this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "previewSelectedGadgetStyle"));
			scope.updateGadgetStyle(true);
			_this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}", "previewSelectedGadgetStyle"));
		};
		
		scope.updateGadgetStyle = function(isPreview){
			_this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "updateGadgetStyle"));
			var gadgetTitleColor ="";
			var gadgetHeaderColor ="";
			var gadgetBodyColor ="";
			var gadgetBorderColor="";
			
			if(getColorPickerValueInRgba(jQuery("#bc_gadgets_cp_title_color"))!=""){
				gadgetTitleColor= getColorPickerValueInRgba(jQuery("#bc_gadgets_cp_title_color"));
				if(isPreview == true){
					jQuery(".gadget-customize .panel-title").css("color",gadgetTitleColor);
				}
			}
			if(getColorPickerValueInRgba(jQuery("#bc_gadgets_cp_header_bg_color"))!=""){
				gadgetHeaderColor= getColorPickerValueInRgba(jQuery("#bc_gadgets_cp_header_bg_color"));
				if(isPreview == true)
					jQuery(".gadget-customize .panel-heading").css("background-color",gadgetHeaderColor);
			}
			if(getColorPickerValueInRgba(jQuery("#bc_gadgets_cp_body_bg_color"))!=""){
				gadgetBodyColor= getColorPickerValueInRgba(jQuery("#bc_gadgets_cp_body_bg_color"));
				if(isPreview == true)
					jQuery(".gadget-customize .panel-body").css("background-color",gadgetBodyColor);
				
			}
			if(getColorPickerValueInRgba(jQuery("#bc_gadgets_cp_border_color"))!=""){
				gadgetBorderColor= getColorPickerValueInRgba(jQuery("#bc_gadgets_cp_border_color"));
				if(isPreview == true)
					jQuery(".gadget-customize .panel-default").css("border-color",gadgetBorderColor);
				
			}
			
			//var json ={"panel-title":{"color":gadgetTitleColor},"panel-heading":{"background-color":gadgetHeaderColor}};
			var gadgetStyleJson = new Array();;
			if(gadgetTitleColor!=""){
				var panelTitleStyles = {};
				panelTitleStyles["color"]=gadgetTitleColor;
				gadgetStyleJson["panel-title"]=panelTitleStyles;
			}
			if(gadgetHeaderColor!=""){
				var panelHeaderStyles = {};
				panelHeaderStyles["background-color"]=gadgetHeaderColor;
				gadgetStyleJson["panel-default > .panel-heading"]=panelHeaderStyles;
			}
			if(gadgetBodyColor!=""){
				var panelBodyStyles = {};
				panelBodyStyles["background-color"]=gadgetBodyColor;
				gadgetStyleJson["panel-body"]=panelBodyStyles;
			}
			if(gadgetBorderColor!=""){
				var panelDefaultStyles = {};
				panelDefaultStyles["border-color"]=gadgetBorderColor;
				gadgetStyleJson["panel-default"]=panelDefaultStyles;
			}
			_this.logger.debug("gadgetStyleJson="+gadgetStyleJson);
			scope.customizationService.updateGadgetPanel(gadgetStyleJson);
			_this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}", "updateGadgetStyle"));
		};
		
		scope.applySelectedGadgetStyle=function(){
			_this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "applySelectedGadgetStyle"));
			scope.launchConfirmDialog(MessageConstants.APPLY_GADGET_STYLE,function(){
				scope.updateGadgetStyle(false);
				scope.userPreferences["customizations"]= scope.customizationService.buildCssProperties();
				scope.userPreferences["customGadgetTimestamp"] = Date.now();
				scope.updatePreferences(function(){
					window.location.reload();	
				});
														
			});
			_this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}", "applySelectedGadgetStyle"));
		};
		
		
		scope.initGadgetCustomization = function(){
			_this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "initGadgetCustomization"));
			scope.customizationService.parseCSSStringToJSON(scope.userPreferences["customizations"],"gadgetPanel");
			
			var panelTitleValue = scope.customizationService.gadgetPanel["panel-title"];
			var panelHeadingValue = scope.customizationService.gadgetPanel["panel-default > .panel-heading"];
			var panelBodyValue = scope.customizationService.gadgetPanel["panel-body"];
			var panelDefaulValue = scope.customizationService.gadgetPanel["panel-default"];

			_this.logger.debug("panelTitleValue="+panelTitleValue+", panelHeadingValue="+panelHeadingValue+", panelBodyValue="+panelBodyValue+", panelDefaulValue="+panelDefaulValue);
			if(panelTitleValue && panelTitleValue["color"]){
				jQuery("#bc_gadgets_cp_title_color input").val(RgbaStringToHex(panelTitleValue["color"]));
				jQuery("#bc_gadgets_cp_title_color i").css("background-color",panelTitleValue["color"]);
			}
			
			if(panelHeadingValue && panelHeadingValue["background-color"]){
				jQuery("#bc_gadgets_cp_header_bg_color input").val(RgbaStringToHex(panelHeadingValue["background-color"]));
				jQuery("#bc_gadgets_cp_header_bg_color i").css("background-color",panelHeadingValue["background-color"]);
			}
			if(panelBodyValue && panelBodyValue["background-color"]){
				jQuery("#bc_gadgets_cp_body_bg_color input").val(RgbaStringToHex(panelBodyValue["background-color"]));
				jQuery("#bc_gadgets_cp_body_bg_color i").css("background-color",panelBodyValue["background-color"]);
			}
			if(panelDefaulValue && panelDefaulValue["border-color"]){
				jQuery("#bc_gadgets_cp_border_color input").val(RgbaStringToHex(panelDefaulValue["border-color"]));
				jQuery("#bc_gadgets_cp_border_color i").css("background-color",panelDefaulValue["border-color"]);
			}
			_this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}", "initGadgetCustomization"));
		};
		
		scope.initMastHeadCustomization = function(){
			_this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "initMastHeadCustomization"));
			scope.customizationService.parseCSSStringToJSON(scope.userPreferences["customizations"],"masthead");
			
			var headerBGColor = scope.customizationService.headerCss["background-color"];
			if ( !headerBGColor ) {
				headerBGColor = "rgba(8,153,204,1)"; // Default color
			}
			var masterHeadDefaultColor = scope.customizationService.headerTabDefaultCss["background-color"];
			if ( !masterHeadDefaultColor) {
				masterHeadDefaultColor = "rgba(8,153,204,1)"; // Default color
			}
			var masterHeadSelectedColor = scope.customizationService.headerTabSelectedCss["background-color"];
			if ( !masterHeadSelectedColor ) {
				masterHeadSelectedColor = "rgba(0,111,151,1)"; // Default color
			}
			
			_this.logger.debug("headerBGColor="+headerBGColor+", masterHeadDefaultColor="+masterHeadDefaultColor+", masterHeadSelectedColor="+masterHeadSelectedColor);
			if(headerBGColor){
				jQuery("#bc_cp_header_bg input").val(RgbaStringToHex(headerBGColor));
				jQuery("#bc_cp_header_bg i").css("background-color",headerBGColor);
			}
			
			if(masterHeadDefaultColor){
				jQuery("#bc_cp_header_tab_default input").val(RgbaStringToHex(masterHeadDefaultColor));
				jQuery("#bc_cp_header_tab_default i").css("background-color",masterHeadDefaultColor);
			}
			if(masterHeadSelectedColor){
				jQuery("#bc_cp_header_tab_selected input").val(RgbaStringToHex(masterHeadSelectedColor));
				jQuery("#bc_cp_header_tab_selected i").css("background-color",masterHeadSelectedColor);
			}
			_this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}", "initMastHeadCustomization"));
		};
		
		scope.deleteLogo=function(){
			_this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "deleteLogo"));
			_this.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.DELETE_LOGO.url));
			this.restClient.invoke(REST_URLS.DELETE_LOGO,
					function(response, status, headers, config, scope) {
						_this.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.DELETE_LOGO.url).replace("{1}", JSON.stringify(response)));
						window.location.reload();
					}, function(response, status, headers, config,
							scope) {
						_this.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.DELETE_LOGO.url).replace("{1}", JSON.stringify(response)));
						scope.eventBus.fireEvent(
								NotificationConstants.ERROR,{"message":MessageConstants.RESTCALL_ERROR 
									+ REST_URLS.DELETE_LOGO.url
									+ " " + userID,"source":scope.instance});
					}, null, "", scope, "");
			_this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}", "deleteLogo"));
		};
		
		scope.updateLogo = function() {
			_this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "updateLogo"));
			var scope = this.scope;
			scope.sharedService.customLogo= true;
			var imageData = jQuery(".fileinput-preview img").attr("src");
			if(imageData==undefined){
				scope.eventBus.fireEvent(
						NotificationConstants.ERROR,
						MessageConstants.LOGO_UPLOAD_ERRORMESSAGE);
				return;
			}
			var allowedFileExtensions = ["image/jpg", "image/jpeg","image/png"]; 
			var orgImage = new Image();
			orgImage.src= imageData;
			
			var fileExtension=orgImage.src.split(';')[0].split(':')[1]
			
			if(allowedFileExtensions.indexOf(fileExtension) < 0){
				scope.eventBus.fireEvent(
						NotificationConstants.ERROR,
						MessageConstants.LOGO_UPLOAD_ERRORMESSAGE);
				return;
			}else{
			
				if(!orgImage.src)
				{
				 scope.sharedService.customLogo= false;
				}
				
		    var jsonData = {
					"logoImage" : imageData,
					
				};
		    _this.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.UPLOAD_LOGO.url));
			this.restClient.invoke(REST_URLS.UPLOAD_LOGO,
					function(response, status, headers, config, scope) {
						_this.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.UPLOAD_LOGO.url).replace("{1}", JSON.stringify(response)));
						window.location.reload();
						scope.sharedService.setCustomLogoImage(imageData);						
					}, function(response, status, headers, config,
							scope) {
						_this.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.UPLOAD_LOGO.url).replace("{1}", JSON.stringify(response)));
						scope.eventBus.fireEvent(
								NotificationConstants.ERROR,{"message":MessageConstants.RESTCALL_ERROR 
									+ REST_URLS.UPLOAD_LOGO.url
									+ " " + userID,"source":scope.instance});
					}, null, jsonData, scope, "");
			}
			_this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}", "updateLogo"));
		};
		scope.previewHeaderStyle=function(){
			_this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "previewHeaderStyle"));
			var rgbaHeaderBg = getColorPickerValueInRgba(jQuery("#bc_cp_header_bg"));
			jQuery(".navbar-default").removeAttr("style");
			if(rgbaHeaderBg!=""){
				jQuery(".navbar-default").css('background-color',rgbaHeaderBg);
			}
			var rgbaHeaderTabDefault = getColorPickerValueInRgba(jQuery("#bc_cp_header_tab_default"));
			if(rgbaHeaderTabDefault!=""){
				jQuery(".t1-button").css('background-color',rgbaHeaderTabDefault);
			} else {
				rgbaHeaderTabDefault = jQuery(".t1-button").css('background-color');
			}
			var rgbaHeaderTabSelected = getColorPickerValueInRgba(jQuery("#bc_cp_header_tab_selected"));
			if(rgbaHeaderTabSelected!=""){
				var customizedTabs = {};
				customizedTabs.isCustomized = true;
				customizedTabs.selectedColor = rgbaHeaderTabSelected;
				customizedTabs.defaultColor = rgbaHeaderTabDefault;
				scope.setCustomizedTabs(customizedTabs);
			}
			_this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}", "previewHeaderStyle"));
		};
		scope.selectTheme=function(themeName){
			_this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "selectTheme"));
			var selectedTheme = scope.customizationService.themes[themeName];
			scope.tempSelectedTheme = themeName;
			var headerbg = selectedTheme["headerbg"];
			var tabDefault = selectedTheme["tab-default"];
			var tabSelected = selectedTheme["tab-selected"];
			var tabSepLeft = selectedTheme["tab-sep-left"];
			var tabSepRight = selectedTheme["tab-sep-left"];
			
			jQuery(".navbar-default").removeAttr("style");
			jQuery(".navbar-default").css('background-color',headerbg);
			jQuery(".t1-button").css('background-color',tabDefault);
			jQuery(".navbar-nav").find(".active").find("a").css('background-color',tabSelected);
			jQuery(".navbar-nav").find(".active").find("a").css('border-bottom-color',tabSelected);
			
			jQuery(".divider-vertical").css('border-left-color',tabSepLeft);
			jQuery(".divider-vertical").css('border-right-color',tabSepRight);
			if(themeName == "Default"){
				jQuery(".t1-button").removeAttr("style");
			}
			jQuery("div.bctabs-tab-content.active").addClass("modify");
			
			_this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}", "selectTheme"));
		};
		
		scope.applySelectedTheme=function(themeName,isSelectTheme){
			_this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "applySelectedTheme"));
			var selectedThemeName = "";
			if(themeName)
				selectedThemeName = themeName;
			else{
				if(scope.tempSelectedTheme){
					selectedThemeName = scope.tempSelectedTheme;
				} else {
					var alertMessage = MessageConstants.COLOR_THEME_NOT_SELECTED;
					_this.scope.partialsLoaderService.launchAlertBox(alertMessage);
					return;
				}
			}
			var dialogMessage = "";
			if(selectedThemeName != "Default"){
				dialogMessage = MessageConstants.SELECT_DEFAULTTHEME;
				dialogMessage = dialogMessage.replace("{0}", COLOR_CONSTANTS[selectedThemeName]);
			} else{
				dialogMessage = scope.sharedService.i18n["SBPCORI1055"];
			}
			
			scope.partialsLoaderService.launchConfirmDialog(dialogMessage,function(){
				
				if(isSelectTheme){
					scope.selectTheme(themeName);
				}
				scope.userPreferences["selectedTheme"]= selectedThemeName;
				
				var selectedTheme = scope.customizationService.themes[selectedThemeName];
				var headerbg = selectedTheme["headerbg"];
				var tabDefault = selectedTheme["tab-default"];
				var tabSelected = selectedTheme["tab-selected"];
				var tabSepLeft = selectedTheme["tab-sep-left"];
				var tabSepRight = selectedTheme["tab-sep-left"];
				
				scope.updateHeaderBackgroundColor(headerbg);
				scope.updateHeaderTabDefaultColor(tabDefault);
				scope.updateHeaderTabSelectedColor(tabSelected);
				scope.updateHeaderSplitterLeft(tabSepLeft);
				scope.updateHeaderSplitterRight(tabSepRight);
				
				scope.userPreferences["customizations"]= scope.customizationService.buildCssProperties();
				jQuery("div.bctabs-tab-content.active").removeClass("modify");
				scope.updatePreferences();
				
			});
			_this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}", "applySelectedTheme"));
		};
		
		
		scope.discardSelectedTheme = function() {
			var themeName = scope.userPreferences["selectedTheme"];
			scope.selectTheme(themeName);
		}
		/**
		 * Updates all custom preferences
		 */
		scope.updateCustomPreferences = function(){
			_this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "updateCustomPreferences"));
			scope.customTDSummaryTitle = scope.sharedService.getCustomUserPreference('customTDSummaryTitle',scope.locale);
			scope.customTDBusinessDataTitle = scope.sharedService.getCustomUserPreference('customTDBusinessDataTitle',scope.locale);
			scope.customPDSummaryTitle = scope.sharedService.getCustomUserPreference('customPDSummaryTitle',scope.locale);
			scope.customPDDiagramTitle = scope.sharedService.getCustomUserPreference('customPDDiagramTitle',scope.locale);
			scope.customQLTasksTitle = scope.sharedService.getCustomUserPreference('customQLTasksTitle',scope.locale);
			scope.customQLCaseTitle = scope.sharedService.getCustomUserPreference('customQLCaseTitle',scope.locale);
			scope.customQLCallableProcessTitle = scope.sharedService.getCustomUserPreference('customQLCallableProcessTitle',scope.locale);
			scope.customCDSummaryTitle = scope.sharedService.getCustomUserPreference('customCDSummaryTitle',scope.locale);
			scope.customCDBusinessDataTitle = scope.sharedService.getCustomUserPreference('customCDBusinessDataTitle',scope.locale);
			scope.customCaseQLTasksTitle = scope.sharedService.getCustomUserPreference('customCaseQLTasksTitle',scope.locale);
			scope.customCaseQLProcessTitle = scope.sharedService.getCustomUserPreference('customCaseQLProcessTitle',scope.locale);
			scope.customDashboardsTitle = scope.sharedService.getCustomUserPreference('customDashboardsTitle',scope.locale);
			scope.customHeaderTitle = scope.sharedService.getCustomUserPreference('customHeaderTitle',scope.locale);
			_this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}", "updateCustomPreferences"));
		};
		
	},
	
	/**
     *@Override
     */ 
	defineListeners:function(){
		this._super();
		this.eventBus.addEventListener(EventConstants.USER_PREFERENCES_LOADED,this._handleEvents.bind(this));
		this.eventBus.addEventListener(EventConstants.GLOBAL_PERMISSION_LOADED,this._handleEvents.bind(this));
	},
	
	defineScope : function() {
		this.$scope.instance = "Customization Controller";
		this.$scope.pageSize=10;
	},
	
	_handleEvents:function(eventType,payload,context){
		switch(eventType){
		case EventConstants.USER_PREFERENCES_LOADED:
			this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_RECEIVED.replace("{0}", EventConstants.USER_PREFERENCES_LOADED));
			this.$scope.customizationService.parseThemes(this.$scope.userPreferences["themes"]);
			this.$scope.initDefaultPreferenceForTitle();
			this.$scope.loadHeaderStyleFromUserPreference();
			break;
		
		case EventConstants.GLOBAL_PERMISSION_LOADED:
			this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_RECEIVED.replace("{0}", EventConstants.GLOBAL_PERMISSION_LOADED));
			if(this.$scope.permissionService){
				this.$scope.canCustomizeBusinessConsole = this.$scope.permissionService.globalPermissions.canCustomizeBusinessConsole;
			}else{
				this.$scope.canCustomizeBusinessConsole =false;
			}
			break;
		}
	},
	destroy : function(event) {
		this.$scope.$on('$destroy', this.destroy.bind(this));
	},
	

	
	
});
CustomizationController.$inject = [ '$scope', 'RestServiceProvider','EventBus','CustomizationService','$log','PermissionService','TaskService','TLMService','SharedService','PartialsLoaderService','$window'];