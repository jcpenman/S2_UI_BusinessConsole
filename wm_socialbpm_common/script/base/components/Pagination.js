// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

(function($) {
	$.fn.paginate = function(options) {
		/*
		 * Default Settings
		 * 
		 */
		var settings = $.extend({
			// These are the defaults.
			total : 1,
			pageSize : 10,
			pageCount:1,
			currentPageNumber : 1,
			pageList : [ 10, 20, 50, 100, 200 ],
			showRefresh : true,
			showPageList : true,	//SBP-2598(issue-3)
			customFromCount : null,
			customToCount : null,
			showFirstLastButtons: true,
			compactView:false,
			paginationSource:"",
			
			displayMessage : "Showing {from} to {to} of {total} items"
		}, options);

		this.addClass("pagination");
		var pageCount =0;
		if( settings.total%settings.pageSize==0){
			pageCount=settings.total/settings.pageSize;
		}else{
			pageCount = Math.floor(settings.total/settings.pageSize)+1;
		}
		
		if(pageCount == 0){
			pageCount++;
		}
		settings.pageCount=pageCount;

		this.html(getTableContent()).promise().done(function(){
			
			var element = $(this).closest('.pagination');
			
			element.find('.refresh').unbind('click').click(function(e) {
			      if (settings.onSelectPage !== undefined) {
			    	  var paginationListSize = settings.showPageList ? $(this).closest(".pagination").find(".pagination-page-list").val() : settings.pageSize;
			    	  settings.onSelectPage(settings.currentPageNumber,paginationListSize,$(this).attr("source"),getArguments($(this)),settings.total);
			      }
			});
			
			element.find('.pagination-page-list').unbind('change').change(function(e) {
			      if (settings.onSelectPage !== undefined) {
			    	  settings.onSelectPage(settings.currentPageNumber,$(this).val(),$(this).attr("source"),getArguments($(this)),settings.total);
			      }
			});
			
			
			if(settings.currentPageNumber!=1){
				element.find('.pagination-first').unbind('click').click(function(e) {
				      if (settings.onSelectPage !== undefined) {
				    	  var paginationListSize = settings.showPageList ? element.find(".pagination-page-list").val() : settings.pageSize;
				    	  settings.onSelectPage(1,paginationListSize,$(this).attr("source"),getArguments($(this)),settings.total);
				      }
				});
				element.find('.pagination-prev').unbind('click').click(function(e) {
				      if (settings.onSelectPage !== undefined) {
				    	  var prevPageNo = parseInt($(this).closest(".pagination-table").attr("pageNumber"))-1;
				    	  var paginationListSize = settings.showPageList ? element.find(".pagination-page-list").val() : settings.pageSize;
				    	  settings.onSelectPage(prevPageNo,paginationListSize,$(this).attr("source"),getArguments($(this)),settings.total);
				      }
				});
			}
			
			if(settings.currentPageNumber!=settings.pageCount){
				element.find('.pagination-next').click(function(e) {
				      if (settings.onSelectPage !== undefined) {
				    	  var nextPageNo = parseInt($(this).closest(".pagination-table").attr("pageNumber"))+1;
				    	  var paginationListSize = settings.showPageList ? element.closest(".pagination").find(".pagination-page-list").val() : settings.pageSize;
				    	  settings.onSelectPage(nextPageNo,paginationListSize,$(this).attr("source"),getArguments($(this)),settings.total);
				      }
				});
				element.find('.pagination-last').unbind('click').click(function(e) {
				      if (settings.onSelectPage !== undefined) {
				    	  var paginationListSize = settings.showPageList ? element.find(".pagination-page-list").val() : settings.pageSize;
				    	  settings.onSelectPage(settings.pageCount,paginationListSize,$(this).attr("source"),getArguments($(this)),settings.total);
				      }
				});
			}
			
			
			element.find(".pagination-num" ).unbind('keypress').keypress(function(event) {
				if ( event.which == 13 ) {
				     var pageSize = settings.showPageList ? element.find(".pagination-page-list").val() : settings.pageSize;
				     var source = $(this).attr("source");
				     var targetPageNo = $(this).val();
				     if(parseInt(targetPageNo)>parseInt(settings.pageCount)||parseInt(targetPageNo)<1 || isNaN(parseInt(targetPageNo)) ){
				    	return;
				     }
				     settings.onSelectPage(targetPageNo,pageSize,source,getArguments($(this)),settings.total); 
				}
				//allow only backspace and numbers
				return !(event.which != 8 && event.which != 0 &&  (event.which < 48 || event.which > 57));
			});
			
		});
		
		function getArguments(element){
			var args = [];
			var uuidElement=element.closest("[uuid]");
			args.pkey = uuidElement.find("[pkey]").attr("pkey");
			args.index = uuidElement.find("[index]").attr("index");
			args.uuid = uuidElement.attr("uuid");
			return args;
		}
		
		
		function getPageCountList(){
			var tableContent = "<table class=\"bc-modal-pagination-label\"  cellspacing=\"0\" cellpadding=\"0\" border=\"0\">";
			tableContent += '<tbody><tr>';
			var visibilityClass = settings.showPageList?'':'vis-hidden';
			tableContent += "<td><select class=\"pagination-page-list bc-modal-pagination-label " + visibilityClass + "\" source=\""+settings.paginationSource+"\" >";
			
			
			
			
			for(var key in settings.pageList){
				if(settings.pageList.hasOwnProperty(key)){
					var elem = settings.pageList[key];
					if(settings.pageSize==elem){
						tableContent += "<option selected=\"selected\">" + elem + "</option>";
					}else{
						tableContent += "<option>" + elem + "</option>";
					}
				}
			}
			/*settings.pageList.each(function(elem) {
				if(settings.pageSize==elem){
					tableContent += "<option selected=\"selected\">" + elem + "</option>";
				}else{
					tableContent += "<option>" + elem + "</option>";
				}
				
			});*/
			
			tableContent += "</select></td></tr></tbody></table>";
			
			return tableContent;
			
		}
		
		
		

		function getTableContent() {

			var tableContent = "<table width=\"100%\" cellspacing=\"0\" cellpadding=\"0\" border=\"0\" class=\"pagination-table\" " +
							"source=\""+settings.paginationSource+"\"  " +
							"pageNumber=\""+settings.currentPageNumber+"\" " +
							"pageSize=\""+settings.pageSize+"\" >";
			
			tableContent += '<tbody><tr>';
			
			//show page list
			tableContent += "<td width='30%' class='tlm-pagination-left-"+ settings.paginationSource +"'>";
			tableContent += getPageCountList();
			tableContent += "</td>";
			
			tableContent +="<td width='40%'> <table width='100%'> <tr> <td width='33%'> </td> <td width='33%'>";
			tableContent += "<table class=\"bc-modal-pagination-label pagination-pull-center\"  cellspacing=\"0\" cellpadding=\"0\" border=\"0\">";
			tableContent += '<tbody><tr>';
		
			tableContent +=getFirstAndPrevBtns();

			if(!settings.compactView){
				tableContent += '<td><span class="pagination-page-text" style="padding-left: 6px;white-space:nowrap;">'+MessageConstants.PAGE+' &nbsp;</span></td>'
			}
			tableContent += "<td><input source=\""+settings.paginationSource+"\" class=\"pagination-num\" style=\"white-space:nowrap;\" type=\"text\" value=\""+settings.currentPageNumber+"\" size=\"2\"></td>"
					+ "<td><span style=\"padding-right: 6px;white-space:nowrap;\">&nbsp; " + MessageConstants.OF.replace("{0}",'').replace("{1}",settings.pageCount) + " &nbsp;"+"&nbsp;</span></td>";


			tableContent +=getNextAndLastBtns();
			

			if(settings.showRefresh){
			tableContent += "<td class=\"hint--top\" data-hint=\""+TooltipConstants.REFRESH+"\"><a href=\"javascript:void(0)\" "
					+ "class=\"l-btn l-btn-small l-btn-plain l-btn-disabled l-btn-plain-disabled\" "
					+ "group=\"\" id=\"\"><span class=\"l-btn-left l-btn-icon-left\"><span "
					+ "class=\"l-btn-text l-btn-empty\">&nbsp;</span><span "
					+ "class=\"l-btn-icon pagination-load refresh\" source=\""+settings.paginationSource+"\" >&nbsp;</span></span></a></td>";
			}
			
			tableContent +="</tr></tbody></table> </td> <td width='33%'> </td> </tr> </table>";
			var fromCount = 0;
			var toCount = 0;
			if(settings.currentPageNumber==settings.pageCount){//last page
				fromCount=(settings.currentPageNumber-1)*settings.pageSize+1;
				toCount=settings.total;
			}else if(settings.currentPageNumber==1){//firstpage
				fromCount=settings.customFromCount?settings.customFromCount:1;
				toCount=settings.customToCount?settings.customToCount:(settings.currentPageNumber)*settings.pageSize;
			}else{//all other pages
				fromCount=settings.customFromCount?settings.customFromCount:(settings.currentPageNumber-1)*settings.pageSize+1;
				toCount=settings.customToCount?settings.customToCount:(settings.currentPageNumber)*settings.pageSize;
			}
			
			if(settings.total == 0){
				fromCount = 0;
				toCount = 0;
			}
			
			tableContent +="<td width='30%' class='tlm-pagination-right-"+ settings.paginationSource +"'>";
			tableContent += "<table class=\"bc-modal-pagination-label\" style=\"float:right;\" cellspacing=\"0\" cellpadding=\"0\" border=\"0\">";
			tableContent += '<tbody><tr>';
			tableContent += "<td style=\"width:100%\"><div class=\"pagination-info bc-modal-pagination-label\">"+MessageConstants.OF.replace("{0}",fromCount+"-"+toCount).replace("{1}",settings.total)+"</div></td>";
			
			tableContent += "</tr></tbody></table>";
			
			tableContent += "</tr></tbody></table>";

			return tableContent;

		};
		
		function getSeparator(){
			return "<td><div class=\"pagination-btn-separator\"></div></td>";
		}
		
		
		function getFirstAndPrevBtns(isDisabled){
			var tableContent="";
			if(settings.showFirstLastButtons){
			tableContent += "<td><a href=\"javascript:void(0)\" "
				+ "class=\"l-btn l-btn-small l-btn-plain l-btn-disabled l-btn-plain-disabled\" "
				+ "group=\"\" id=\"\"><span class=\"l-btn-left l-btn-icon-left\"><span "
				+ "class=\"l-btn-text l-btn-empty\">&nbsp;</span><span "
				+ "class=\"l-btn-icon pagination-first\" source=\""+settings.paginationSource+"\">&nbsp;</span></span></a></td>";
			}
			tableContent += "<td><a href=\"javascript:void(0)\" "
				+ "class=\"l-btn l-btn-small l-btn-plain l-btn-disabled l-btn-plain-disabled\" "
				+ "group=\"\" id=\"\"><span class=\"l-btn-left l-btn-icon-left\"><span "
				+ "class=\"l-btn-text l-btn-empty\">&nbsp;</span><span "
				+ "class=\"l-btn-icon pagination-prev\" source=\""+settings.paginationSource+"\">&nbsp;</span></span></a></td>";
			
			return tableContent;
		}
		
		
		
		function getNextAndLastBtns(isDisabled){
			var tableContent="";
			tableContent += "<td><a href=\"javascript:void(0)\" "
				+ "class=\"l-btn l-btn-small l-btn-plain l-btn-disabled l-btn-plain-disabled\" "
				+ "group=\"\" id=\"\"><span class=\"l-btn-left l-btn-icon-left\"><span "
				+ "class=\"l-btn-text l-btn-empty\">&nbsp;</span><span "
				+ "class=\"l-btn-icon pagination-next\" source=\""+settings.paginationSource+"\">&nbsp;</span></span></a></td>";
			if(settings.showFirstLastButtons){
			tableContent += "<td><a href=\"javascript:void(0)\" "
				+ "class=\"l-btn l-btn-small l-btn-plain l-btn-disabled l-btn-plain-disabled\" "
				+ "group=\"\" id=\"\"><span class=\"l-btn-left l-btn-icon-left\"><span "
				+ "class=\"l-btn-text l-btn-empty\">&nbsp;</span><span "
				+ "class=\"l-btn-icon pagination-last\" source=\""+settings.paginationSource+"\">&nbsp;</span></span></a></td>";
			}
			return tableContent;
		}
		

	};

})(jQuery);
