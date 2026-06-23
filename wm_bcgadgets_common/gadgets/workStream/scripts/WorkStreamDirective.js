// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

angular.module('SBPM.workstream', []).directive('workstream',['PermissionService', 'EventBus', function (PermissionService, EventBus) {
    return {
        restrict: 'E, A, C',
        
        link: function (scope, element, attrs, controller) {
        	
        	var keyLinksPanel;
        	scope.noOfCharacters=(element.width()/(parseInt(element.css("font-size"))*3/4)).floor();
        	
        	element.closest(".whn_cb").on("mouseenter", function(event){
        		jQuery(this).find(".whn_cb_menu_icon").css("visibility","visible");
        		jQuery(this).closest(".cb-table").find(".cb-table-td-green-bar").removeClass("cb-table-td-green-bar").addClass("cb-table-td-blue-bar");
        		jQuery(this).closest(".cb-table").find(".cb-table-td-blue-bar-selected").addClass("cb-table-td-green-bar");
        	});
        	
        	
        	
        	element.closest(".whn_cb").on("mouseleave", function(event){
        		jQuery(this).find(".whn_cb_menu_icon").css("visibility","hidden");
        		jQuery(this).closest(".cb-table").find(".cb-table-td-blue-bar").removeClass("cb-table-td-blue-bar").addClass("cb-table-td-green-bar");
        		//Also handle highlighted state
        	});
        	
        	element.find(".whn_cb").on("mouseenter", function(event){
        		jQuery(this).find(".whn_cb_menu_icon").css("visibility","visible");
        		jQuery(this).closest(".cb-table").find(".cb-table-td-green-bar").removeClass("cb-table-td-green-bar").addClass("cb-table-td-blue-bar");
        		jQuery(this).closest(".cb-table").find(".cb-table-td-blue-bar-selected").addClass("cb-table-td-green-bar");
        	});
        	
        	
        	
        	element.find(".whn_cb").on("mouseleave", function(event){
        		jQuery(this).find(".whn_cb_menu_icon").css("visibility","hidden");
        		jQuery(this).closest(".cb-table").find(".cb-table-td-blue-bar").removeClass("cb-table-td-blue-bar").addClass("cb-table-td-green-bar");
        		//Also handle highlighted state
        	});
        	
        	
        	element.find(".cb-actions").on("mouseleave", function(event){
        		jQuery(this).find(".open > .dropdown-menu").css("display","none");
        	});

        	element.find(".TLMkeyLinks").unbind("click").on("click",function(event){
        		var taskData = JSON.parse(jQuery(this).closest(".whn_panel_inner").attr("taskData"));
        		
        		if(jQuery(this).hasClass("TLMkeyLinks")){
        			event.stopPropagation();
        		}
        		
        		keyLinksPanel = jQuery(this).closest(".whn_panel_inner").find(".whn_keylinks_panel");
        		if(keyLinksPanel.is(':visible')){
        			keyLinksPanel.hide();
        			//_this.eventBus.fireEvent(EventConstants.LOAD_EXPERTSPANEL,taskData.taskTypeName);
        		}else{
        			EventBus.addEventListener(EventConstants.GET_KEYLINKS,function(taskType){
        				keyLinksPanel.show();
        				EventBus.removeEventListener(EventConstants.GET_KEYLINKS);
                	});
        			scope.showTLMKeyLinks(taskData);
        			//scope.eventBus.fireEvent(EventConstants.LOAD_EXPERTSPANEL,taskData.taskTypeName);		
        		}
        		
        		
        		
        		jQuery(this).closest(".whn_container").find(".whn_cb_blue_bg").each(function(){
        			jQuery(this).removeClass("whn_cb_selected");
        		});
        		
        		var selectedCandyBarContainer = jQuery(this).parents().closest(".whn_panel_tasktypes");
    			
    			selectedCandyBarContainer.find(".whn_cb_blue_bg").each(function(){
    				jQuery(this).addClass("whn_cb_selected");
    			});
        	});
        	
        	//Attaching case keylink events
        	element.find(".CLMkeyLinks").unbind("click").on("click",function(event){
        		var caseData = JSON.parse(jQuery(this).closest(".whn_panel_inner").attr("caseData"));
        		
        		if(jQuery(this).hasClass("CLMkeyLinks")){
        			event.stopPropagation();
        		}
        		
        		keyLinksPanel = jQuery(this).closest(".whn_panel_inner").find(".whn_keylinks_panel");
        		if(keyLinksPanel.is(':visible')){
        			keyLinksPanel.hide();
        		}else{
        			EventBus.addEventListener(EventConstants.GET_CASE_KEYLINKS,function(taskType){
        				keyLinksPanel.show();
        				EventBus.removeEventListener(EventConstants.GET_CASE_KEYLINKS);
                	});
        			scope.showCLMKeyLinks(caseData);		
        		}
        		
        		
        		
        		jQuery(this).closest(".whn_container").find(".whn_cb_blue_bg").each(function(){
        			jQuery(this).removeClass("whn_cb_selected");
        		});
        		
        		var selectedCandyBarContainer = jQuery(this).parents().closest(".whn_panel_tasktypes");
    			
    			selectedCandyBarContainer.find(".whn_cb_blue_bg").each(function(){
    				jQuery(this).addClass("whn_cb_selected");
    			});
        	});
        	
        	element.closest(".whn_candybar_table").unbind("click").on("click",function(event){
        		event.stopPropagation();
        		//jQuery('#actionsMenu').removeClass('open');
        		jQuery
        		jQuery(this).find('.dropdown.open').removeClass('open');
        		
        		jQuery(this).closest(".whn_container_content").find(".whn_cb_blue_bg").each(function(){
        			jQuery(this).removeClass("whn_cb_selected");
        		});
        		
        		var selectedCandyBarContainer = jQuery(this).closest(".whn_panel_tasktypes");
    			
    			selectedCandyBarContainer.find(".whn_cb_blue_bg").each(function(){
    				jQuery(this).addClass("whn_cb_selected");
    			});
        	});
        	
        	
        	element.closest(".whn_panel_processtypes").unbind("click").on("click",function(event){
        		
        		jQuery(this).closest(".whn_container_content").find(".whn_cb_blue_bg").each(function(){
        			jQuery(this).removeClass("whn_cb_selected");
        		});
        		
        		var selectedCandyBarContainer = jQuery(this).closest(".whn_panel_processtypes");
    			
    			selectedCandyBarContainer.find(".whn_process_cb_blue_bg").each(function(){
    				jQuery(this).addClass("whn_cb_selected");
    			});
        	});
        	
        	
        }
    };
}]);